<?php

namespace Modules\JenisSampah\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\Setoran\Models\Setoran;

class JenisSampah extends Model
{
    use HasFactory;

    protected $table = 'JenisSampahs';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama_Jenis',
        'kategori',
        'harga_per_kg',
        'deskripsi',
    
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'harga_per_kg' => 'decimal',
        ];
    }

    /**
     * Kumpulan Setoran kondisi yang merujuk pada JenisSampah kota ini.
     *
     * @return HasMany<Setoran, $this>
     */
    public function Setorans(): HasMany
    {
        return $this->hasMany(Setoran::class, 'JenisSampah_id');
    }
}
