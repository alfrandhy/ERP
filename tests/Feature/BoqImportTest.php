<?php

use App\Models\Boq;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;

uses(RefreshDatabase::class);

beforeEach(function () {
    Project::create([
        'projectcode' => 'BOQ-CSV-01',
        'customer_id' => null,
        'customername' => 'CSV Customer',
        'descriptionwork' => 'CSV BOQ import test project',
        'projectcategory' => 'Project SI',
        'pono' => 'PO-CSV-01',
        'sino' => 'SI-CSV-01',
        'podate' => '2026-01-01',
        'orderdatereceived' => '2026-01-01',
        'month' => '1',
        'year' => '2026',
        'deliverydateaccordingtopo' => '2026-02-01',
        'deliverydate' => '2026-02-01',
        'remark' => '-',
        'location' => 'Test',
        'lastpayment' => '-',
        'top1' => '-',
        'top2' => '-',
        'top3' => '-',
        'top4' => '-',
        'projectperformance' => '-',
    ]);
});

test('BOQ items can be imported from CSV using display column headers', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $csv = implode("\n", [
        'Project Code,PART NO.,Description,Material,Dimension,QTY,Unit,Type',
        'BOQ-CSV-01,PN-001,"Bracket, galvanized",Steel,10x20mm,4,pcs,material',
        'BOQ-CSV-01,PN-002,Support plate,Aluminum,5mm,2,pcs,construction',
    ]);

    $this->actingAs($user)
        ->post(route('boqs.import'), [
            'file' => UploadedFile::fake()->createWithContent('boq-items.csv', $csv),
        ])
        ->assertRedirect(route('boqs.index'))
        ->assertSessionHas('success', 'Imported 2 BOQ items.');

    expect(Boq::count())->toBe(2)
        ->and(Boq::where('partno', 'PN-001')->value('description'))->toBe('Bracket, galvanized')
        ->and(Boq::where('partno', 'PN-002')->value('projectcode'))->toBe('BOQ-CSV-01');
});

test('BOQ CSV import rejects invalid rows without partially inserting valid rows', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $csv = implode("\n", [
        'projectcode,partno,description,material,dimension,qty,unit,type',
        'BOQ-CSV-01,PN-001,Valid item,Steel,10x20mm,4,pcs,material',
        'UNKNOWN-PROJECT,PN-002,Invalid item,Steel,10x20mm,2,pcs,material',
    ]);

    $this->actingAs($user)
        ->from(route('boqs.index'))
        ->post(route('boqs.import'), [
            'file' => UploadedFile::fake()->createWithContent('boq-items.csv', $csv),
        ])
        ->assertRedirect(route('boqs.index'))
        ->assertSessionHasErrors('file');

    expect(Boq::count())->toBe(0);
});
