<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pet extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'owner_id',
        'owner_firebase_id',
        'species',
        'breed',
        'age',
        'gender',
        'weight',
        'image',
        'description',
    ];

    protected function casts(): array
{
    return [
        'age' => 'float',
        'weight' => 'float',
    ];
}

    public function owner(): BelongsTo
    {
        return $this->belongsTo(Owner::class);
    }
}
