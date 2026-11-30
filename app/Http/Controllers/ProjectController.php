<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Customer;
use Exception;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;
use App\Http\Requests\ProjectFormRequest;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class ProjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $projects = Project::with('customer')->latest()->get()->map(fn($project) => [
            'id' => $project->id,
            'projectcode' => $project->projectcode,
            'customer_id' => $project->customer_id,
            'customername' => $project->customer?->name ?? $project->customername,
            'descriptionwork' => $project->descriptionwork,
            'projectcategory' => $project->projectcategory,
            'pono' => $project->pono,
            'sino' => $project->sino,
            'podate' => $project->podate,
            'orderdatereceived' => $project->orderdatereceived,
            'month' => $project->month,
            'year' => $project->year,
            'deliverydateaccordingtopo' => $project->deliverydateaccordingtopo,
            'deliverydate' => $project->deliverydate,
            'remark' => $project->remark,
            'location' => $project->location,
            'lastpayment' => $project->lastpayment,
            'top1' => $project->top1,
            'top2' => $project->top2,
            'top3' => $project->top3,
            'top4' => $project->top4,
            'projectperformance' => $project->projectperformance,
            'created_at' => $project->created_at?->format('dMy H:i'),
            'updated_at' => $project->updated_at?->format('dMy H:i'),
        ]);
        return Inertia::render('projects/indexprojects', [
            'projects' => $projects,
        ]);
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:10240'],
        ]);

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        if ($handle === false) {
            throw ValidationException::withMessages(['file' => 'The uploaded CSV file could not be read.']);
        }

        $requiredHeaders = [
            'projectcode', 'customername', 'descriptionwork', 'projectcategory', 'pono', 'sino',
            'podate', 'orderdatereceived', 'month', 'year', 'deliverydateaccordingtopo',
            'deliverydate', 'location', 'lastpayment'
        ];
        $dateHeaders = ['podate', 'orderdatereceived', 'deliverydateaccordingtopo', 'deliverydate'];

        try {
            $headerRow = fgetcsv($handle, 0, ',', '"', '\\');
            if ($headerRow === false) {
                throw ValidationException::withMessages(['file' => 'The CSV file is empty.']);
            }

            $headerRow[0] = preg_replace('/^\xEF\xBB\xBF/', '', (string) $headerRow[0]);
            $headers = array_map(static fn ($header) => strtolower(trim((string) $header)), $headerRow);

            if (count($headers) !== count(array_unique($headers))) {
                throw ValidationException::withMessages(['file' => 'The CSV file contains duplicate column headers.']);
            }

            $missingHeaders = array_diff($requiredHeaders, $headers);
            if ($missingHeaders !== []) {
                throw ValidationException::withMessages([
                    'file' => 'Missing required CSV columns: ' . implode(', ', $missingHeaders) . '.',
                ]);
            }

            $customers = Customer::query()->get(['id', 'name'])->keyBy(
                static fn (Customer $customer) => strtolower(trim($customer->name)),
            );
            $existingProjectCodes = Project::query()->pluck('projectcode')->flip();
            $seenProjectCodes = [];
            $records = [];
            $recordNumber = 1;

            while (($row = fgetcsv($handle, 0, ',', '"', '\\')) !== false) {
                $recordNumber++;
                $values = array_map(static function ($value) {
                    $value = (string) ($value ?? '');
                    if (!mb_check_encoding($value, 'UTF-8')) {
                        $value = mb_convert_encoding($value, 'UTF-8', 'Windows-1252');
                    }

                    return trim($value);
                }, $row);

                if (count($values) === 1 && $values[0] === '') {
                    continue;
                }

                if (count($values) !== count($headers)) {
                    throw ValidationException::withMessages([
                        'file' => "CSV record {$recordNumber} has a different number of values than the header.",
                    ]);
                }

                if (count($records) >= 5000) {
                    throw ValidationException::withMessages(['file' => 'The CSV file cannot contain more than 5,000 projects.']);
                }

                $data = array_combine($headers, $values);
                $validator = Validator::make($data, [
                    'projectcode' => ['required', 'string', 'max:255'],
                    'customername' => ['required', 'string', 'max:255'],
                    'descriptionwork' => ['string'],
                    'projectcategory' => ['string', 'max:255'],
                    'pono' => ['string', 'max:255'],
                    'sino' => ['string', 'max:255'],
                    'podate' => ['string', 'max:255'],
                    'orderdatereceived' => ['string', 'max:255'],
                    'month' => ['string', 'max:255'],
                    'year' => ['string', 'max:255'],
                    'deliverydateaccordingtopo' => ['string', 'max:255'],
                    'deliverydate' => ['string', 'max:255'],
                    'remark' => ['string', 'max:255'],
                    'location' => ['string', 'max:255'],
                    'lastpayment' => ['string', 'max:255'],
                    'top1' => ['string', 'max:255'],
                    'top2' => ['string', 'max:255'],
                    'top3' => ['string', 'max:255'],
                    'top4' => ['string', 'max:255'],
                    'projectperformance' => ['string', 'max:255'],
                ]);

                if ($validator->fails()) {
                    throw ValidationException::withMessages([
                        'file' => "CSV record {$recordNumber}: " . $validator->errors()->first(),
                    ]);
                }

                foreach ($dateHeaders as $dateHeader) {
                    if ($data[$dateHeader] === '') {
                        continue;
                    }

                    $normalizedDate = $this->normalizeCsvDate($data[$dateHeader]);
                    if ($normalizedDate === null) {
                        throw ValidationException::withMessages([
                            'file' => "CSV record {$recordNumber}: {$dateHeader} must be YYYY-MM-DD or D-M-YY.",
                        ]);
                    }

                    $data[$dateHeader] = $normalizedDate;
                }

                $customer = $customers->get(strtolower($data['customername']));
                if ($customer === null) {
                    throw ValidationException::withMessages([
                        'file' => "CSV record {$recordNumber}: customer \"{$data['customername']}\" was not found.",
                    ]);
                }

                $projectCode = $data['projectcode'];
                if (isset($existingProjectCodes[$projectCode]) || isset($seenProjectCodes[$projectCode])) {
                    throw ValidationException::withMessages([
                        'file' => "CSV record {$recordNumber}: project code \"{$projectCode}\" already exists or is duplicated in the file.",
                    ]);
                }

                $seenProjectCodes[$projectCode] = true;
                $records[] = [
                    ...$data,
                    'customer_id' => $customer->id,
                    'customername' => $customer->name,
                ];
            }
        } finally {
            fclose($handle);
        }

        if ($records === []) {
            throw ValidationException::withMessages(['file' => 'The CSV file does not contain any project rows.']);
        }

        DB::transaction(function () use ($records) {
            foreach ($records as $record) {
                Project::create($record);
            }
        });

        $count = count($records);

        return redirect()->route('projects.index')
            ->with('success', "Imported {$count} project" . ($count === 1 ? '' : 's') . '.');
    }

    public function export(): StreamedResponse
    {
        $columns = [
            'id', 'projectcode', 'customer_id', 'customername', 'descriptionwork', 'projectcategory',
            'pono', 'sino', 'podate', 'orderdatereceived', 'month', 'year',
            'deliverydateaccordingtopo', 'deliverydate', 'remark', 'location',
            'lastpayment', 'top1', 'top2', 'top3', 'top4', 'projectperformance',
            'created_at', 'updated_at',
        ];

        return response()->streamDownload(function () use ($columns) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, $columns);

            Project::with('customer')->orderBy('id')->chunk(500, function ($projects) use ($handle, $columns) {
                foreach ($projects as $project) {
                    fputcsv($handle, array_map(
                        fn (string $column) => $column === 'customername'
                            ? ($project->customer?->name ?? $project->customername)
                            : $project->{$column},
                        $columns,
                    ));
                }
            });

            fclose($handle);
        }, 'projects-' . now()->format('Y-m-d-His') . '.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('projects/formprojects', [
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ProjectFormRequest $request)
    {
        $validated = $request->validated();
        $customer = Customer::findOrFail($validated['customer_id']);
        $validated['customername'] = $customer->name;
        $validated['projectcode'] = $this->generateProjectCode($customer, $validated['year'], $validated['podate']);
        Project::create($validated);

        return redirect()->route('projects.index')->with('success', 'Project created.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Project $project)
    {
        return Inertia::render('projects/formprojects', [
            'project' => $project->load('customer'),
            'isView' => true,
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Project $project)
    {
        return Inertia::render('projects/formprojects', [
            'project' => $project->load('customer'),
            'isEdit' => true,
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ProjectFormRequest $request, Project $project)
    {
        $validated = $request->validated();
        $validated['customername'] = Customer::findOrFail($validated['customer_id'])->name;
        $project->update($validated);

        return redirect()->route('projects.index')->with('success', 'Project updated.');
    }

    private function generateProjectCode(Customer $customer, string $year, string $date): string
    {
        $month = Carbon::createFromFormat('Y-m-d', $date)->format('m');
        $sequence = Project::where('year', $year)->count() + 1;
        $customerCode = strtoupper(trim($customer->code));

        do {
            $projectCode = sprintf('%s %s%s%03d', substr($customerCode, 0, 255), substr($year, -2), $month, $sequence);
            $sequence++;
        } while (Project::where('projectcode', $projectCode)->exists());

        return $projectCode;
    }

    private function normalizeCsvDate(string $value): ?string
    {
        if (preg_match('/^(\d{4})-(\d{1,2})-(\d{1,2})$/', $value, $matches)) {
            [, $year, $month, $day] = $matches;
        } elseif (preg_match('/^(\d{1,2})-(\d{1,2})-(\d{2}|\d{4})$/', $value, $matches)) {
            [, $day, $month, $year] = $matches;
            if (strlen($year) === 2) {
                $twoDigitYear = (int) $year;
                $year = (string) ($twoDigitYear < 70 ? 2000 + $twoDigitYear : 1900 + $twoDigitYear);
            }
        } else {
            return null;
        }

        $year = (int) $year;
        $month = (int) $month;
        $day = (int) $day;

        return checkdate($month, $day, $year)
            ? sprintf('%04d-%02d-%02d', $year, $month, $day)
            : null;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Project $project)
    {
        $project->delete();

        return redirect()->route('projects.index')->with('success', 'Project deleted.');
    }
}
