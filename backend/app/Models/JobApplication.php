<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JobApplication extends Model
{
    public const STATUSES = ['To apply', 'Applied', 'Interview', 'Offer', 'Rejected'];

    protected $fillable = [
        'company', 'position', 'location', 'job_url', 'status',
        'applied_on', 'follow_up_on', 'notes',
    ];

    protected function casts(): array
    {
        return ['applied_on' => 'date:Y-m-d', 'follow_up_on' => 'date:Y-m-d'];
    }
}
