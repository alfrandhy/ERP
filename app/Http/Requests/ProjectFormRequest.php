<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProjectFormRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'projectcode' => ['nullable', 'string', 'max:255', 'unique:projects,projectcode,' . $this->route('project')?->id],
            'customer_id' => ['required', 'exists:customers,id'],
            'descriptionwork' => ['required', 'string'],
            'projectcategory' => ['required', 'string', 'max:255'],
            'pono' => ['required', 'string', 'max:255'],
            'sino' => ['required', 'string', 'max:255'],
            'podate' => ['required', 'date_format:Y-m-d'],
            'orderdatereceived' => ['required', 'date_format:Y-m-d'],
            'month' => ['required', 'string', 'max:255'],
            'year' => ['required', 'string', 'max:255'],
            'deliverydateaccordingtopo' => ['required', 'date_format:Y-m-d'],
            'deliverydate' => ['required', 'date_format:Y-m-d'],
            'remark' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'lastpayment' => ['required', 'string', 'max:255'],
            'top1' => ['required', 'string', 'max:255'],
            'top2' => ['required', 'string', 'max:255'],
            'top3' => ['required', 'string', 'max:255'],
            'top4' => ['required', 'string', 'max:255'],
            'projectperformance' => ['required', 'string', 'max:255'],
        ];
    }
}
