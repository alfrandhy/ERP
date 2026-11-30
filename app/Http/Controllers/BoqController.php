<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Boq;
use App\Models\Project;
use Exception;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Http\Requests\BoqFormRequest;
use Illuminate\Support\Facedes\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class BoqController extends Controller
{
    public function import(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:10240'],
        ]);

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        if ($handle === false) {
            throw ValidationException::withMessages(['file' => 'The uploaded CSV file could not be read.']);
        }

        $requiredHeaders = ['projectcode', 'partno', 'description', 'material', 'dimension', 'qty', 'unit', 'type'];
        $records = [];
        $recordNumber = 1;

        try {
            $headerRow = fgetcsv($handle, 0, ',', '"', '\\');
            if ($headerRow === false) {
                throw ValidationException::withMessages(['file' => 'The CSV file is empty.']);
            }

            $headerRow[0] = preg_replace('/^\xEF\xBB\xBF/', '', (string) $headerRow[0]);
            $headers = array_map(static function ($header): string {
                $normalized = strtolower((string) preg_replace('/[^a-z0-9]/i', '', trim((string) $header)));

                return match ($normalized) {
                    'partnumber', 'partdwgno' => 'partno',
                    'quantity' => 'qty',
                    'itemtype' => 'type',
                    default => $normalized,
                };
            }, $headerRow);

            if (count($headers) !== count(array_unique($headers))) {
                throw ValidationException::withMessages(['file' => 'The CSV file contains duplicate column headers.']);
            }

            $missingHeaders = array_diff($requiredHeaders, $headers);
            if ($missingHeaders !== []) {
                throw ValidationException::withMessages([
                    'file' => 'Missing required CSV columns: ' . implode(', ', $missingHeaders) . '.',
                ]);
            }

            while (($row = fgetcsv($handle, 0, ',', '"', '\\')) !== false) {
                $recordNumber++;
                $values = array_map(static function ($value): string {
                    $value = (string) ($value ?? '');
                    if (! mb_check_encoding($value, 'UTF-8')) {
                        $value = mb_convert_encoding($value, 'UTF-8', 'Windows-1252');
                    }

                    return trim($value);
                }, $row);

                if ($values === [] || count(array_filter($values, static fn (string $value) => $value !== '')) === 0) {
                    continue;
                }

                if (count($values) !== count($headers)) {
                    throw ValidationException::withMessages([
                        'file' => "CSV record {$recordNumber} has a different number of values than the header.",
                    ]);
                }

                if (count($records) >= 5000) {
                    throw ValidationException::withMessages(['file' => 'The CSV file cannot contain more than 5,000 BOQ items.']);
                }

                $data = array_combine($headers, $values);
                $validator = Validator::make($data, [
                    'projectcode' => ['required', 'string', 'max:255', 'exists:projects,projectcode'],
                    'partno' => ['required', 'string', 'max:255'],
                    'description' => ['required', 'string'],
                    'material' => ['required', 'string', 'max:255'],
                    'dimension' => ['required', 'string', 'max:255'],
                    'qty' => ['required', 'numeric', 'min:0', 'max:255'],
                    'unit' => ['required', 'string', 'max:255'],
                    'type' => ['required', 'string', 'max:255'],
                ]);

                if ($validator->fails()) {
                    throw ValidationException::withMessages([
                        'file' => "CSV record {$recordNumber}: " . $validator->errors()->first(),
                    ]);
                }

                $records[] = $data;
            }
        } finally {
            fclose($handle);
        }

        if ($records === []) {
            throw ValidationException::withMessages(['file' => 'The CSV file does not contain any BOQ rows.']);
        }

        DB::transaction(function () use ($records): void {
            foreach ($records as $record) {
                Boq::create($record);
            }
        });

        $count = count($records);

        return redirect()->route('boqs.index')
            ->with('success', "Imported {$count} BOQ item" . ($count === 1 ? '' : 's') . '.');
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $boqs = Boq::latest()->get()->map(fn($boq) => [
            'id' => $boq->id,
            'projectcode' => $boq->projectcode,
            'partno' => $boq->partno,
            'description' => $boq->description,
            'material' => $boq->material,
            'dimension' => $boq->dimension,
            'qty' => $boq->qty,
            'unit' => $boq->unit,
            'type' => $boq->type,
            'created_at' => $boq->created_at->format('dMy h:m'),
            'updated_at' => $boq->updated_at->format('dMy h:m'),
        ]);
        return Inertia::render('boqs/indexboqs', [
            'boqs' => $boqs,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('boqs/formboq', [
            'projects' => Project::query()->orderBy('projectcode')->pluck('projectcode'),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(BoqFormRequest $request)
    {
        // dd($request->all());
        try {

            $boq = Boq::create([
                'projectcode' => $request->projectcode,
                'partno' => $request->partno,
                'description' => $request->description,
                'material' => $request->material,
                'dimension' => $request->dimension,
                'qty' => $request->qty,
                'unit' => $request->unit,
                'type' => $request->type,
            ]);

            if ($boq) {
                return redirect()->route('boqs.index')
                    ->with('success', 'BOQ inputted')
                ;
            }
            return redirect()->back()
                ->with('error', 'BOQ not inputted, check again')
            ;
        } catch (Exception $e) {
            log::error('BOQ creation failed: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Boq $boq)
    {
        return Inertia::render('boqs/formboq', [
            'boq' => $boq,
            'isView' => true,
            'projects' => Project::query()->orderBy('projectcode')->pluck('projectcode'),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Boq $boq)
    {
        return Inertia::render('boqs/formboq', [
            'boq' => $boq,
            'isEdit' => true,
            'projects' => Project::query()->orderBy('projectcode')->pluck('projectcode'),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(BoqFormRequest $request, Boq $boq)
    {
        try {
            if ($boq) {
                $boq->projectcode = $request->projectcode;
                $boq->partno = $request->partno;
                $boq->description = $request->description;
                $boq->material = $request->material;
                $boq->dimension = $request->dimension;
                $boq->qty = $request->qty;
                $boq->unit = $request->unit;
                $boq->type = $request->type;

                $boq->save();
                return redirect()->route('boqs.index')->with('success', 'BOQ Updated');
            }
            return redirect()->back()->with('error', 'BOQ Not Updated, Check Again');
        } catch (Exeption $e) {
            Log::error('BOQ updated failed: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Boq $boq)
    {
        try {
            if ($boq) {
                $boq->delete();
                return redirect()->back()->with('success', 'BOQ Deleted');
            }
            return redirect()->back()->with('error', 'BOQ Not Deleted');
        } catch (Exception $e) {
            Log::error('BOQ deletion failed: ' . $e->getMessage());
        }
    }
}
