<?php

use App\Models\Boq;
use App\Models\User;

test('authenticated users can view a boq show page with the correct component', function () {
    $user = User::factory()->create();
    $boq = Boq::create([
        'projectcode' => 'PRJ-001',
        'partno' => 'P-001',
        'description' => 'Test description',
        'material' => 'Steel',
        'dimension' => '10x10',
        'qty' => 5,
        'unit' => 'pcs',
        'type' => 'material',
    ]);

    $this->actingAs($user)
        ->get(route('boqs.show', $boq))
        ->assertOk()
        ->assertJsonPath('component', 'boqs/showboq');
});
