<?php

namespace App\Http\Controllers;

use App\Http\Requests\PurchaseRequestFormRequest;
use App\Models\Boq;
use App\Models\Customer;
use App\Models\PurchaseRequest;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class PurchaseRequestController extends Controller
{
    public function index(): Response
    {
        $purchaseRequests = PurchaseRequest::with(['customer', 'reviewedBy', 'checkedBy', 'approvedBy', 'creator', 'updater'])
            ->latest()
            ->get()
            ->map(fn (PurchaseRequest $purchaseRequest) => [
                'id' => $purchaseRequest->id,
                'pr_no' => $purchaseRequest->pr_no,
                'request_date' => $purchaseRequest->request_date->format('Y-m-d'),
                'customer' => $purchaseRequest->customer->name,
                'specific_date' => $purchaseRequest->specific_date?->format('Y-m-d'),
                'year' => $purchaseRequest->year,
                'month' => $purchaseRequest->month,
                'year_month' => $purchaseRequest->year_month,
                'status' => $purchaseRequest->status,
                'status_pr' => $purchaseRequest->status_pr,
                'checked' => $purchaseRequest->checked,
                'approved' => $purchaseRequest->approved,
                'reviewed_by_name' => $purchaseRequest->reviewedBy?->name,
                'checked_by_name' => $purchaseRequest->checkedBy?->name,
                'approved_by_name' => $purchaseRequest->approvedBy?->name,
                'created_by_name' => $purchaseRequest->creator?->name,
                'updated_by_name' => $purchaseRequest->updater?->name,
                'created_at' => $purchaseRequest->created_at?->format('d M Y'),
                'updated_at' => $purchaseRequest->updated_at?->format('d M Y'),
            ]);

        return Inertia::render('purchase-requests/index', [
            'purchaseRequests' => $purchaseRequests,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('purchase-requests/form', $this->formOptions());
    }

    public function store(PurchaseRequestFormRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $details = $data['details'];
        unset($data['details']);
        $data['pr_no'] = $this->generatePrNumber($data['request_date']);
        $data['year_month'] = $this->formatYearMonth($data['year'], $data['month']);
        $data['status_pr'] = 'Draft';
        $data['created_by'] = $request->user()->id;
        $data['updated_by'] = $request->user()->id;

        $storedPaths = [];
        try {
            $this->storeUploads($request, $data, $storedPaths);
            DB::transaction(function () use ($data, $details): void {
                $purchaseRequest = PurchaseRequest::create($data);
                $this->storeDetails($purchaseRequest, $details);
            });
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($storedPaths);
            throw $exception;
        }

        return redirect()->route('purchase-requests.index')->with('success', 'Purchase request created.');
    }

    public function show(PurchaseRequest $purchaseRequest): Response
    {
        $purchaseRequest->load(['customer', 'details', 'reviewedBy', 'checkedBy', 'approvedBy', 'creator', 'updater']);

        return Inertia::render('purchase-requests/form', [
            ...$this->formOptions(),
            'purchaseRequest' => $this->formData($purchaseRequest),
            'isView' => true,
        ]);
    }

    public function edit(PurchaseRequest $purchaseRequest): Response
    {
        $purchaseRequest->load(['customer', 'details', 'reviewedBy', 'checkedBy', 'approvedBy', 'creator', 'updater']);

        return Inertia::render('purchase-requests/form', [
            ...$this->formOptions(),
            'purchaseRequest' => $this->formData($purchaseRequest),
            'isEdit' => true,
        ]);
    }

    public function update(PurchaseRequestFormRequest $request, PurchaseRequest $purchaseRequest): RedirectResponse
    {
        $data = $request->validated();
        $details = $data['details'];
        unset($data['details']);
        $data['year_month'] = $this->formatYearMonth($data['year'], $data['month']);
        $data['updated_by'] = $request->user()->id;
        unset($data['attachment']);

        $existingDetails = $purchaseRequest->details()->get()->keyBy('id')->all();
        $oldPaths = [];
        if ($request->hasFile('attachment') && $purchaseRequest->attachment) {
            $oldPaths[] = $purchaseRequest->attachment;
        }
        $oldFilePr = $purchaseRequest->file_pr;
        $data['file_pr'] = null;
        $data['file_pr_name'] = null;

        $newPaths = [];
        try {
            $this->storeUploads($request, $data, $newPaths);
            DB::transaction(function () use ($purchaseRequest, $data, $details, $existingDetails): void {
                $purchaseRequest->update($data);
                $purchaseRequest->details()->delete();
                $this->storeDetails($purchaseRequest, $details, $existingDetails);
            });
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($newPaths);
            throw $exception;
        }

        Storage::disk('local')->delete($oldPaths);
        if ($oldFilePr) {
            Storage::disk('local')->delete($oldFilePr);
        }

        return redirect()->route('purchase-requests.index')->with('success', 'Purchase request updated.');
    }

    public function destroy(PurchaseRequest $purchaseRequest): RedirectResponse
    {
        $paths = array_filter([$purchaseRequest->attachment, $purchaseRequest->file_pr]);
        $purchaseRequest->delete();
        Storage::disk('local')->delete($paths);

        return redirect()->route('purchase-requests.index')->with('success', 'Purchase request deleted.');
    }

    public function download(PurchaseRequest $purchaseRequest, string $file): StreamedResponse
    {
        if (! in_array($file, ['attachment', 'file_pr'], true)) {
            abort(404);
        }

        $path = $purchaseRequest->{$file};
        if (! $path || Storage::disk('local')->missing($path)) {
            abort(404);
        }

        $name = $purchaseRequest->{$file . '_name'} ?: basename($path);

        return Storage::disk('local')->download($path, $name);
    }

    public function generatePdf(PurchaseRequest $purchaseRequest): RedirectResponse
    {
        $purchaseRequest->load(['customer', 'details', 'reviewedBy', 'checkedBy', 'approvedBy', 'creator', 'updater']);

        $fileName = 'PR-' . str_replace('/', '-', $purchaseRequest->pr_no) . '.pdf';
        $path = 'purchase-requests/file_pr/' . $purchaseRequest->id . '-' . Str::uuid() . '.pdf';
        $contents = Pdf::loadView('purchase-requests.pdf', [
            'purchaseRequest' => $purchaseRequest,
        ])->setPaper('a4', 'landscape')->output();

        if (! Storage::disk('local')->put($path, $contents)) {
            throw new RuntimeException('Unable to store the generated Purchase Request PDF.');
        }

        $oldPath = $purchaseRequest->file_pr;
        try {
            DB::transaction(fn () => PurchaseRequest::withoutTimestamps(
                fn () => $purchaseRequest->update([
                    'file_pr' => $path,
                    'file_pr_name' => $fileName,
                ]),
            ));
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($path);
            throw $exception;
        }

        if ($oldPath && $oldPath !== $path) {
            Storage::disk('local')->delete($oldPath);
        }

        return redirect()->route('purchase-requests.show', $purchaseRequest)
            ->with('success', 'Purchase Request PDF generated.');
    }

    private function formOptions(): array
    {
        return [
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
            'users' => User::query()->orderBy('name')->get(['id', 'name']),
            'boqs' => Boq::query()
                ->orderBy('projectcode')
                ->orderBy('partno')
                ->get(['id', 'projectcode', 'partno', 'description', 'material', 'dimension', 'qty', 'unit'])
                ->map(fn (Boq $boq) => [
                    'id' => $boq->id,
                    'project_code' => $boq->projectcode,
                    'part_no' => $boq->partno,
                    'description' => $boq->description,
                    'material' => $boq->material,
                    'dimension' => $boq->dimension,
                    'qty' => (string) $boq->qty,
                    'unit' => $boq->unit,
                ]),
        ];
    }

    private function formData(PurchaseRequest $purchaseRequest): array
    {
        return [
            'id' => $purchaseRequest->id,
            'pr_no' => $purchaseRequest->pr_no,
            'request_date' => $purchaseRequest->request_date->format('Y-m-d'),
            'customer_id' => $purchaseRequest->customer_id,
            'specific_date' => $purchaseRequest->specific_date?->format('Y-m-d'),
            'year' => $purchaseRequest->year,
            'month' => $purchaseRequest->month,
            'year_month' => $purchaseRequest->year_month,
            'status' => $purchaseRequest->status,
            'status_pr' => $purchaseRequest->status_pr,
            'note_for_rejection' => $purchaseRequest->note_for_rejection,
            'reviewed_by' => $purchaseRequest->reviewed_by,
            'checked_by' => $purchaseRequest->checked_by,
            'approved_by' => $purchaseRequest->approved_by,
            'note' => $purchaseRequest->note,
            'attachment' => $purchaseRequest->attachment,
            'attachment_name' => $purchaseRequest->attachment_name,
            'unique_code_pdf' => $purchaseRequest->unique_code_pdf,
            'checked' => $purchaseRequest->checked,
            'approved' => $purchaseRequest->approved,
            'file_pr' => $purchaseRequest->file_pr,
            'file_pr_name' => $purchaseRequest->file_pr_name,
            'reviewed_by_name' => $purchaseRequest->reviewedBy?->name,
            'checked_by_name' => $purchaseRequest->checkedBy?->name,
            'approved_by_name' => $purchaseRequest->approvedBy?->name,
            'created_by_name' => $purchaseRequest->creator?->name,
            'updated_by_name' => $purchaseRequest->updater?->name,
            'details' => $purchaseRequest->details->map(fn ($detail) => [
                'id' => $detail->id,
                'boq_id' => $detail->boq_id,
                'boq_code' => $detail->boq_code,
                'project_code' => $detail->project_code,
                'part_no' => $detail->part_no,
                'description' => $detail->description,
                'detail_description' => $detail->detail_description ?? '',
                'dimension' => $detail->dimension,
                'material' => $detail->material,
                'qty' => (string) $detail->qty,
                'unit' => $detail->unit,
                'note' => $detail->note ?? '',
            ]),
        ];
    }

    private function storeUploads(PurchaseRequestFormRequest $request, array &$data, array &$storedPaths): void
    {
        if (! $request->hasFile('attachment')) {
            return;
        }

        $file = $request->file('attachment');
        $path = $file->store('purchase-requests/attachment', 'local');
        if (! is_string($path) || $path === '') {
            throw new RuntimeException('Unable to store the attachment file.');
        }

        $data['attachment'] = $path;
        $data['attachment_name'] = mb_substr($file->getClientOriginalName(), 0, 255);
        $storedPaths[] = $path;
    }

    private function storeDetails(PurchaseRequest $purchaseRequest, array $details, array $existingDetails = []): void
    {
        $boqs = Boq::query()
            ->whereIn('id', array_column($details, 'boq_id'))
            ->get()
            ->keyBy('id');

        foreach ($details as $position => $detail) {
            $boq = $boqs->get((int) $detail['boq_id']);
            if (! $boq) {
                throw new RuntimeException('A selected BOQ item is no longer available.');
            }
            $existingDetail = isset($detail['id']) ? ($existingDetails[$detail['id']] ?? null) : null;
            $sameBoq = $existingDetail && (int) $existingDetail->boq_id === (int) $boq->id;

            $purchaseRequest->details()->create([
                'boq_id' => $boq->id,
                'boq_code' => $sameBoq ? $existingDetail->boq_code : $boq->projectcode . ' / ' . $boq->partno,
                'project_code' => $sameBoq ? $existingDetail->project_code : $boq->projectcode,
                'part_no' => $sameBoq ? $existingDetail->part_no : $boq->partno,
                'description' => $sameBoq ? $existingDetail->description : $boq->description,
                'detail_description' => $detail['detail_description'] ?? null,
                'dimension' => $sameBoq ? $existingDetail->dimension : $boq->dimension,
                'material' => $sameBoq ? $existingDetail->material : $boq->material,
                'qty' => $detail['qty'],
                'unit' => $boq->unit,
                'note' => $detail['note'] ?? null,
                'position' => $position,
            ]);
        }
    }

    private function generatePrNumber(string $requestDate): string
    {
        $date = Carbon::createFromFormat('Y-m-d', $requestDate);
        $yearStart = $date->copy()->startOfYear()->toDateString();
        $yearEnd = $date->copy()->endOfYear()->toDateString();
        $sequence = PurchaseRequest::query()
            ->whereBetween('request_date', [$yearStart, $yearEnd])
            ->count() + 1;

        do {
            $prNumber = sprintf('%02d%03d/PR-SGS/%02d', $date->month, $sequence, $date->format('y'));
            $sequence++;
        } while (PurchaseRequest::query()->where('pr_no', $prNumber)->exists());

        return $prNumber;
    }

    private function formatYearMonth(int|string $year, int|string $month): string
    {
        return sprintf('%04d-%02d', $year, $month);
    }
}
