<?php

namespace App\Http\Requests;

use App\Models\SystemSetting;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreOrganizationApplicationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null) {
            return false;
        }

        if (! $user->isAdmin() && ! (bool) SystemSetting::get('accreditation_window_open', true)) {
            return false;
        }

        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $isSubmitting = $this->input('submit_action') === 'submit';

        if (! $isSubmitting) {
            // Draft validation
            return [
                'name' => ['required', 'string', 'max:255'],
                'acronym' => ['nullable', 'string', 'max:20'],
                'type' => ['required', 'in:new,renewal'],
                'category' => ['nullable', 'string', 'max:100'],
                'description' => ['nullable', 'string'],
                'mission_statement' => ['nullable', 'string'],
                'faculty_advisor_name' => ['nullable', 'string', 'max:255'],
                'faculty_advisor_email' => ['nullable', 'email', 'max:255'],
                'faculty_advisor_department' => ['nullable', 'string', 'max:255'],
                'faculty_advisor_confirmed' => ['nullable', 'boolean'],
                'constitution_bylaws' => ['nullable', 'string'],
                'has_non_discrimination_clause' => ['nullable', 'boolean'],
                'members' => ['nullable', 'array'],
                'members.*.full_name' => ['nullable', 'string', 'max:255'],
                'members.*.student_id' => ['nullable', 'string', 'max:50'],
                'members.*.email' => ['nullable', 'email', 'max:255'],
                'members.*.role' => ['nullable', 'string', 'max:100'],
                'members.*.is_active' => ['nullable', 'boolean'],
                'events' => ['nullable', 'array'],
                'events.*.title' => ['nullable', 'string', 'max:255'],
                'events.*.description' => ['nullable', 'string'],
                'events.*.planned_date' => ['nullable', 'date'],
                'events.*.venue' => ['nullable', 'string', 'max:255'],
                'events.*.estimated_budget' => ['nullable', 'numeric', 'min:0'],
            ];
        }

        // Full submission validation enforcing official rules
        return [
            'name' => ['required', 'string', 'max:255'],
            'acronym' => ['nullable', 'string', 'max:20'],
            'type' => ['required', 'in:new,renewal'],
            'category' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string', 'min:20'],
            'mission_statement' => ['required', 'string', 'min:20'],
            'faculty_advisor_name' => ['required', 'string', 'max:255'],
            'faculty_advisor_email' => ['required', 'email', 'max:255'],
            'faculty_advisor_department' => ['required', 'string', 'max:255'],
            'faculty_advisor_confirmed' => ['accepted'],
            'constitution_bylaws' => ['required', 'string', 'min:50'],
            'has_non_discrimination_clause' => ['accepted'],
            'members' => [
                'required',
                'array',
                'min:10',
                function ($attribute, $value, $fail) {
                    $activeMembers = collect($value)->filter(fn ($m) => ($m['is_active'] ?? true) == true);
                    if ($activeMembers->count() < 10) {
                        $fail('Official guidelines require a minimum of 10 active student members with valid student IDs on the roster.');
                    }
                },
            ],
            'members.*.full_name' => ['required', 'string', 'max:255'],
            'members.*.student_id' => ['required', 'string', 'max:50'],
            'members.*.email' => ['required', 'email', 'max:255'],
            'members.*.role' => ['required', 'string', 'max:100'],
            'events' => ['required', 'array', 'min:1'],
            'events.*.title' => ['required', 'string', 'max:255'],
            'events.*.planned_date' => ['required', 'date'],
            'events.*.venue' => ['nullable', 'string', 'max:255'],
            'events.*.estimated_budget' => ['nullable', 'numeric', 'min:0'],
        ];
    }

    /**
     * Custom validation error messages.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'faculty_advisor_confirmed.accepted' => 'Faculty advisor consent and signature confirmation is required by university policy.',
            'has_non_discrimination_clause.accepted' => 'You must agree and affirm the Institutional Non-Discrimination Policy clause.',
            'members.min' => 'Official guidelines require an active roster of at least 10 student members.',
            'constitution_bylaws.min' => 'Constitutional bylaws must be detailed and articulate organization structure (minimum 50 characters).',
            'events.min' => 'You must include at least one planned event in your academic term event calendar.',
        ];
    }
}
