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

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Project $project)
    {
        $project->delete();

        return redirect()->route('projects.index')->with('success', 'Project deleted.');
    }
}
