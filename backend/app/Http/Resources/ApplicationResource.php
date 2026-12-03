<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company' => $this->company,
            'position' => $this->position,
            'location' => $this->location,
            'job_url' => $this->job_url,
            'status' => $this->status,
            'applied_on' => $this->applied_on?->format('Y-m-d'),
            'follow_up_on' => $this->follow_up_on?->format('Y-m-d'),
            'notes' => $this->notes,
        ];
    }
}
