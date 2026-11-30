<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    public function create()
    {
        return Inertia::render('attendance/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_card_code' => ['required', 'string', 'max:100'],
            'attendance_date' => ['required', 'date_format:Y-m-d'],
            'action' => ['required', 'in:clock_in,clock_out'],
            'face_photo' => ['required', 'image', 'mimes:jpeg,png,webp', 'max:5120'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);

        try {
            $response = Http::withUserAgent('SabataniAttendance/1.0 ('.config('app.url').')')
                ->acceptJson()
                ->timeout(8)
                ->get('https://nominatim.openstreetmap.org/reverse', [
                    'format' => 'jsonv2',
                    'lat' => $validated['latitude'],
                    'lon' => $validated['longitude'],
                ]);
        } catch (ConnectionException) {
            throw ValidationException::withMessages([
                'latitude' => 'The address lookup service is unavailable. Please try again.',
            ]);
        }

        $address = $response->json('display_name');
        if (! $response->successful() || ! is_string($address) || $address === '') {
            throw ValidationException::withMessages([
                'latitude' => 'We could not look up the location address. Please try again.',
            ]);
        }

        $photoPath = $request->file('face_photo')->store('attendance/faces', 'local');

        Attendance::create([
            'id_card_code' => trim($validated['id_card_code']),
            'attendance_date' => $validated['attendance_date'],
            'action' => $validated['action'],
            'face_photo_path' => $photoPath,
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'address' => $address,
            'submitted_at' => now(),
        ]);

        return redirect()->route('attendance.create')->with('success', 'Attendance submitted successfully.');
    }
}
