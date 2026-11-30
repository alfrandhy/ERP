<?php

use App\Models\Attendance;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

it('shows the attendance form without requiring login', function () {
    $this->withoutVite()
        ->get(route('attendance.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('attendance/create'));
});

it('stores a face photo with server submission time and a reverse-geocoded address', function () {
    Storage::fake('local');
    Http::fake([
        'nominatim.openstreetmap.org/*' => Http::response(['display_name' => 'Central Jakarta, Indonesia']),
    ]);

    $this->post(route('attendance.store'), [
        'id_card_code' => 'EMP-001',
        'attendance_date' => '2026-11-28',
        'action' => 'clock_in',
        'face_photo' => UploadedFile::fake()->image('face.jpg'),
        'latitude' => '-6.2000000',
        'longitude' => '106.8166667',
    ])->assertRedirect(route('attendance.create'))
        ->assertSessionHas('success');

    $attendance = Attendance::firstOrFail();
    expect($attendance->id_card_code)->toBe('EMP-001')
        ->and($attendance->action)->toBe('clock_in')
        ->and($attendance->address)->toBe('Central Jakarta, Indonesia')
        ->and($attendance->submitted_at)->not->toBeNull();

    Storage::disk('local')->assertExists($attendance->face_photo_path);
    Http::assertSent(fn (ClientRequest $request) => str_contains($request->url(), 'nominatim.openstreetmap.org')
        && $request['lat'] === '-6.2000000'
        && $request['lon'] === '106.8166667');
});

it('rejects invalid coordinates and attendance actions', function () {
    Http::fake();

    $this->from(route('attendance.create'))
        ->post(route('attendance.store'), [
            'id_card_code' => 'EMP-001',
            'attendance_date' => '2026-11-28',
            'action' => 'break',
            'face_photo' => UploadedFile::fake()->image('face.jpg'),
            'latitude' => '200',
            'longitude' => '106.8166667',
        ])
        ->assertRedirect(route('attendance.create'))
        ->assertSessionHasErrors(['action', 'latitude']);

    Http::assertNothingSent();
});

it('does not save attendance when the address lookup fails', function () {
    Storage::fake('local');
    Http::fake([
        'nominatim.openstreetmap.org/*' => Http::response([], 503),
    ]);

    $this->from(route('attendance.create'))
        ->post(route('attendance.store'), [
            'id_card_code' => 'EMP-001',
            'attendance_date' => '2026-11-28',
            'action' => 'clock_in',
            'face_photo' => UploadedFile::fake()->image('face.jpg'),
            'latitude' => '-6.2000000',
            'longitude' => '106.8166667',
        ])
        ->assertRedirect(route('attendance.create'))
        ->assertSessionHasErrors(['latitude']);

    expect(Attendance::count())->toBe(0);
    expect(Storage::disk('local')->allFiles('attendance/faces'))->toBe([]);
});
