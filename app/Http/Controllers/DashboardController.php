<?php

namespace App\Http\Controllers;

use App\Models\Boq;
use App\Models\Customer;
use App\Models\Project;
use App\Models\User;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $today = Carbon::today();
        $projects = Project::with('customer')->latest()->get();
        $upcoming = $projects->filter(fn (Project $project) => $project->deliverydate && Carbon::parse($project->deliverydate)->between($today, $today->copy()->addDays(30)))->sortBy('deliverydate')->take(5)->values();
        $overdue = $projects->filter(fn (Project $project) => $project->deliverydate && Carbon::parse($project->deliverydate)->isBefore($today))->count();
        $notifications = collect();
        if ($overdue) $notifications->push(['type' => 'critical', 'title' => 'Overdue deliveries', 'detail' => "$overdue project(s) past delivery date."]);
        $unassigned = $projects->whereNull('customer_id')->count();
        if ($unassigned) $notifications->push(['type' => 'warning', 'title' => 'Customer relation incomplete', 'detail' => "$unassigned project(s) need a customer assignment."]);
        if ($upcoming->isEmpty()) $notifications->push(['type' => 'info', 'title' => 'No delivery window', 'detail' => 'No delivery is scheduled in the next 30 days.']);

        return Inertia::render('dashboard', [
            'metrics' => ['projects' => $projects->count(), 'customers' => Customer::count(), 'boqs' => Boq::count(), 'overdue' => $overdue, 'yearProjects' => $projects->where('year', $today->year)->count()],
            'upcomingProjects' => $upcoming->map(fn (Project $project) => ['projectcode' => $project->projectcode, 'customer' => $project->customer?->name ?? $project->customername, 'deliverydate' => Carbon::parse($project->deliverydate)->format('d M Y'), 'days' => $today->diffInDays(Carbon::parse($project->deliverydate))])->values(),
            'recentProjects' => $projects->take(6)->map(fn (Project $project) => ['projectcode' => $project->projectcode, 'customer' => $project->customer?->name ?? $project->customername, 'category' => $project->projectcategory, 'performance' => $project->projectperformance])->values(),
            'notifications' => $notifications->values(), 'today' => $today->format('l, d F Y'), 'userCount' => User::count(),
        ]);
    }
}