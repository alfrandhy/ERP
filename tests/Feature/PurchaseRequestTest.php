<?php

use App\Models\Boq;
use App\Models\Customer;
use App\Models\PurchaseRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('purchase requests get yearly numbers and derived year month and store files privately', function () {
    Storage::fake('local');

    $user = User::factory()->create(['email_verified_at' => now()]);
    $customer = Customer::create([
        'name' => 'Purchase Request Customer',
        'code' => 'PRC',
    ]);
    $boq = Boq::create([
        'projectcode' => 'PROJECT-PR-01',
        'partno' => 'PART-001',
        'description' => 'BOQ description',
        'material' => 'Steel',
        'dimension' => '20 x 30 mm',
        'qty' => '2',
        'unit' => 'pcs',
        'type' => 'material',
    ]);
    $secondBoq = Boq::create([
        'projectcode' => 'PROJECT-PR-02',
        'partno' => 'PART-002',
        'description' => 'Second BOQ item',
        'material' => 'Aluminum',
        'dimension' => '10 x 10 mm',
        'qty' => '1',
        'unit' => 'm',
        'type' => 'material',
    ]);

    $payload = [
        'request_date' => '2026-07-14',
        'customer_id' => $customer->id,
        'specific_date' => '2026-07-20',
        'year' => '2026',
        'month' => '7',
        'status' => 'Urgent request',
        'year_month' => '1999-01',
        'status_pr' => 'Pending',
        'note_for_rejection' => '',
        'reviewed_by' => (string) $user->id,
        'checked_by' => (string) $user->id,
        'approved_by' => '',
        'note' => 'Need procurement review',
        'attachment' => UploadedFile::fake()->create('quote.pdf', 12),
        'unique_code_pdf' => 'PDF-2026-001',
        'checked' => false,
        'approved' => false,
        'details' => [[
            'key' => 'new-0',
            'boq_id' => $boq->id,
            'boq_code' => 'untrusted code',
            'project_code' => 'untrusted project',
            'part_no' => 'untrusted part',
            'description' => 'untrusted description',
            'detail_description' => 'Cut to required size',
            'dimension' => 'untrusted dimension',
            'material' => 'untrusted material',
            'qty' => '3.25',
            'unit' => 'untrusted unit',
            'note' => 'Deliver in one batch',
        ], [
            'key' => 'new-1',
            'boq_id' => $secondBoq->id,
            'boq_code' => 'PROJECT-PR-02 / PART-002',
            'project_code' => 'PROJECT-PR-02',
            'part_no' => 'PART-002',
            'description' => 'Second BOQ item',
            'detail_description' => 'Include mounting hardware',
            'dimension' => '10 x 10 mm',
            'material' => 'Aluminum',
            'qty' => '1',
            'unit' => 'm',
            'note' => '',
        ]],
    ];

    $this->actingAs($user)
        ->post(route('purchase-requests.store'), $payload)
        ->assertRedirect(route('purchase-requests.index'))
        ->assertSessionHas('success', 'Purchase request created.');

    $purchaseRequest = PurchaseRequest::firstOrFail();

    expect($purchaseRequest->pr_no)->toBe('07001/PR-SGS/26')
        ->and($purchaseRequest->year_month)->toBe('2026-07')
        ->and($purchaseRequest->created_by)->toBe($user->id)
        ->and($purchaseRequest->updated_by)->toBe($user->id)
        ->and($purchaseRequest->checked_by)->toBe($user->id)
        ->and($purchaseRequest->reviewed_by)->toBe($user->id)
        ->and($purchaseRequest->status)->toBe('Urgent request')
        ->and($purchaseRequest->status_pr)->toBe('Draft')
        ->and($purchaseRequest->creator->name)->toBe($user->name);

    $details = $purchaseRequest->details;
    $detail = $details->firstOrFail();
    expect($details)->toHaveCount(2);
    expect($detail->boq_code)->toBe('PROJECT-PR-01 / PART-001')
        ->and($detail->project_code)->toBe('PROJECT-PR-01')
        ->and($detail->part_no)->toBe('PART-001')
        ->and($detail->description)->toBe('BOQ description')
        ->and($detail->detail_description)->toBe('Cut to required size')
        ->and($detail->dimension)->toBe('20 x 30 mm')
        ->and($detail->material)->toBe('Steel')
        ->and((float) $detail->qty)->toBe(3.25)
        ->and($detail->unit)->toBe('pcs')
        ->and($detail->note)->toBe('Deliver in one batch');

    $purchaseRequest->load(['customer', 'details', 'reviewedBy', 'checkedBy', 'approvedBy', 'creator', 'updater']);
    $this->view('purchase-requests.pdf', compact('purchaseRequest'))
        ->assertSee('BOQ Code')
        ->assertSee('PROJECT-PR-01 / PART-001')
        ->assertSee('Cut to required size')
        ->assertSee('Include mounting hardware');

    Storage::disk('local')->assertExists($purchaseRequest->attachment);

    $this->get(route('purchase-requests.files.download', [$purchaseRequest->id, 'attachment']))
        ->assertOk()
        ->assertHeader('content-disposition');

    $this->post(route('purchase-requests.generate-pdf', $purchaseRequest->id))
        ->assertRedirect(route('purchase-requests.show', $purchaseRequest->id))
        ->assertSessionHas('success', 'Purchase Request PDF generated.');

    $purchaseRequest->refresh();
    Storage::disk('local')->assertExists($purchaseRequest->file_pr);
    expect($purchaseRequest->file_pr_name)->toBe('PR-07001-PR-SGS-26.pdf')
        ->and(str_starts_with(Storage::disk('local')->get($purchaseRequest->file_pr), '%PDF-'))->toBeTrue();

    $this->get(route('purchase-requests.files.download', [$purchaseRequest->id, 'file_pr']))
        ->assertOk()
        ->assertHeader('content-disposition');

    $generatedPdfPath = $purchaseRequest->file_pr;
    $updatePayload = $payload;
    unset($updatePayload['attachment']);
    $updatePayload['details'][0]['qty'] = '4';
    $updatePayload['details'][0]['id'] = $details[0]->id;
    $updatePayload['details'][1]['id'] = $details[1]->id;
    $boq->update(['description' => 'Updated BOQ description']);

    $this->put(route('purchase-requests.update', $purchaseRequest->id), $updatePayload)
        ->assertRedirect(route('purchase-requests.index'));

    $purchaseRequest->refresh();
    expect($purchaseRequest->file_pr)->toBeNull()
        ->and((float) $purchaseRequest->details()->firstOrFail()->qty)->toBe(4.0)
        ->and($purchaseRequest->details()->firstOrFail()->description)->toBe('BOQ description')
        ->and($purchaseRequest->details()->count())->toBe(2);
    Storage::disk('local')->assertMissing($generatedPdfPath);
});

test('purchase request numbers count all requests in the request year and status PR stays draft until workflow updates it', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $customer = Customer::create([
        'name' => 'Yearly Sequence Customer',
        'code' => 'YSC',
    ]);
    $boq = Boq::create([
        'projectcode' => 'PROJECT-PR-02',
        'partno' => 'PART-002',
        'description' => 'Second BOQ description',
        'material' => 'Aluminum',
        'dimension' => '10 x 10 mm',
        'qty' => '5',
        'unit' => 'm',
        'type' => 'material',
    ]);

    $basePayload = [
        'request_date' => '2026-07-01',
        'customer_id' => $customer->id,
        'year' => '2026',
        'month' => '7',
        'status' => 'Normal request',
        'reviewed_by' => '',
        'checked_by' => '',
        'approved_by' => '',
        'checked' => false,
        'approved' => false,
        'details' => [[
            'key' => 'new-0',
            'boq_id' => $boq->id,
            'boq_code' => 'PROJECT-PR-02 / PART-002',
            'project_code' => 'PROJECT-PR-02',
            'part_no' => 'PART-002',
            'description' => 'Second BOQ description',
            'detail_description' => '',
            'dimension' => '10 x 10 mm',
            'material' => 'Aluminum',
            'qty' => '5',
            'unit' => 'm',
            'note' => '',
        ]],
    ];

    $this->actingAs($user)
        ->post(route('purchase-requests.store'), [...$basePayload, 'status_pr' => 'Approved'])
        ->assertRedirect(route('purchase-requests.index'));

    $firstRequest = PurchaseRequest::firstOrFail();
    $this->put(route('purchase-requests.update', $firstRequest->id), [
        ...$basePayload,
        'status' => 'Important request',
        'status_pr' => 'Rejected',
    ])->assertRedirect(route('purchase-requests.index'));

    $this->post(route('purchase-requests.store'), [
        ...$basePayload,
        'request_date' => '2026-08-03',
        'month' => '8',
        'status_pr' => 'Approved',
    ])->assertRedirect(route('purchase-requests.index'));

    expect(PurchaseRequest::orderBy('id')->pluck('pr_no')->all())
        ->toBe(['07001/PR-SGS/26', '08002/PR-SGS/26'])
        ->and($firstRequest->fresh()->status)->toBe('Important request')
        ->and($firstRequest->fresh()->status_pr)->toBe('Draft')
        ->and(PurchaseRequest::orderBy('id')->pluck('status_pr')->all())->toBe(['Draft', 'Draft']);

    $this->post(route('purchase-requests.store'), [
        ...$basePayload,
        'status' => 'Low priority',
    ])->assertSessionHasErrors('status');

    expect(PurchaseRequest::count())->toBe(2);
});
