<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class AdminReviewDecisionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->isAdmin();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $decision = $this->input('decision');
        $reasonsRequired = in_array($decision, ['revision_required', 'rejected'], true);

        return [
            'decision' => ['required', 'in:approved,revision_required,rejected'],
            'reasons' => [
                $reasonsRequired ? 'required' : 'nullable',
                'string',
                function ($attribute, $value, $fail) use ($reasonsRequired) {
                    if ($reasonsRequired && empty(trim((string) $value))) {
                        $fail('Per administrative guidelines, you must state specific, actionable reasons when requesting revisions or rejecting an application.');
                    }
                },
            ],
            'checklist_results' => ['nullable', 'array'],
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
            'decision.required' => 'Please select a review decision (Approve, Request Revisions, or Reject).',
            'decision.in' => 'Invalid review decision selected.',
        ];
    }
}
