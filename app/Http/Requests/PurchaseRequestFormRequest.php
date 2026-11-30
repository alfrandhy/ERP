<?php

namespace App\Http\Requests;

use App\Models\PurchaseRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PurchaseRequestFormRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'request_date' => ['required', 'date_format:Y-m-d'],
            'customer_id' => ['required', 'exists:customers,id'],
            'specific_date' => ['nullable', 'date_format:Y-m-d'],
            'year' => ['required', 'integer', 'min:1900', 'max:9999'],
            'month' => ['required', 'integer', 'min:1', 'max:12'],
            'status' => ['required', 'string', Rule::in(PurchaseRequest::PRIORITIES)],
            'note_for_rejection' => ['nullable', 'string', 'max:5000'],
            'reviewed_by' => ['nullable', 'exists:users,id'],
            'checked_by' => ['nullable', 'exists:users,id'],
            'approved_by' => ['nullable', 'exists:users,id'],
            'note' => ['nullable', 'string', 'max:5000'],
            'attachment' => ['nullable', 'file', 'max:10240'],
            'unique_code_pdf' => ['nullable', 'string', 'max:255'],
            'checked' => ['required', 'boolean'],
            'approved' => ['required', 'boolean'],
            'details' => ['required', 'array', 'min:1'],
            'details.*.key' => ['nullable', 'string', 'max:100'],
            'details.*.id' => ['nullable', 'integer', 'exists:purchase_request_details,id'],
            'details.*.boq_id' => ['required', 'integer', 'exists:boqs,id'],
            'details.*.boq_code' => ['nullable', 'string', 'max:512'],
            'details.*.project_code' => ['nullable', 'string', 'max:255'],
            'details.*.part_no' => ['nullable', 'string', 'max:255'],
            'details.*.description' => ['nullable', 'string', 'max:5000'],
            'details.*.detail_description' => ['nullable', 'string', 'max:5000'],
            'details.*.dimension' => ['nullable', 'string', 'max:255'],
            'details.*.material' => ['nullable', 'string', 'max:255'],
            'details.*.qty' => ['required', 'numeric', 'gt:0'],
            'details.*.unit' => ['nullable', 'string', 'max:255'],
            'details.*.note' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
