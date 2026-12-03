<?php

namespace App\Http\Requests;

use App\Models\JobApplication;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Version 1 is a local, single-person application. No public deployment.
        return true;
    }

    public function rules(): array
    {
        return [
            'company' => ['required', 'string', 'max:255'],
            'position' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'job_url' => ['nullable', 'url:http,https', 'max:2048'],
            'status' => ['required', Rule::in(JobApplication::STATUSES)],
            'applied_on' => ['nullable', 'date_format:Y-m-d'],
            'follow_up_on' => ['nullable', 'date_format:Y-m-d'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
