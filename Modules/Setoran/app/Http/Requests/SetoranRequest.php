<?php

namespace Modules\Setoran\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SetoranRequest extends FormRequest
{
    public const STATUS_OPTIONS = [
        'ringan',
        'berat',
        'Over kapasitas',
    ];

    public const STATUS = [
        'menunggu',
        'diverivikasi',
        'ditolak',
    ];

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'JenisSampah_id' => ['required', 'integer', 'exists:JenisSampahs,id'],
            'berat_kg' => ['required', 'string', Rule::in(self::STATUS_OPTIONS)],
            'tanggal_setor' => ['required', 'integer', 'min:0'],
            'catatan' => ['required', 'string', 'max:2000'],
            'status'=>['string', Rule::in(self::STATUS)],
            'foto_bukti' => ['nullable', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
            'harga_saat_order'=>['interger','min:0'],
            'total_nilai'=>['interger','min:0']
        ];
    }

    /**
     * Validasi bersyarat lintas field antara status_kondisi dan jumlah_kerusakan.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->has('status_kondisi') || $validator->errors()->has('jumlah_kerusakan')) {
                    return;
                }

                $status = (string) $this->input('status_kondisi');
                $jumlahKerusakan = (int) $this->input('jumlah_kerusakan');

                if ($status === 'Terawat' && $jumlahKerusakan !== 0) {
                    $validator->errors()->add(
                        'berat_kg',
                        'Untuk status kondisi Terawat, jumlah fasilitas yang rusak harus bernilai 0.'
                    );
                }

                if (in_array($status, ['Perlu Perawatan', 'Rusak Berat'], true) && $jumlahKerusakan <= 0) {
                    $validator->errors()->add(
                        'jumlah_kerusakan',
                        'Untuk status Perlu Perawatan atau Rusak Berat, jumlah fasilitas yang rusak wajib lebih dari 0.'
                    );
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'JenisSampah_id.required' => 'JenisSampah kota wajib dipilih.',
            'JenisSampah_id.exists' => 'JenisSampah kota yang dipilih tidak terdaftar di database.',
            'status_kondisi.required' => 'Status kondisi JenisSampah wajib dipilih.',
            'status_kondisi.in' => 'Status kondisi harus berupa Terawat, Perlu Perawatan, atau Rusak Berat.',
            'jumlah_kerusakan.required' => 'Jumlah fasilitas yang rusak wajib diisi.',
            'jumlah_kerusakan.integer' => 'Jumlah fasilitas yang rusak harus berupa bilangan bulat.',
            'jumlah_kerusakan.min' => 'Jumlah fasilitas yang rusak minimal 0.',
            'deskripsi.required' => 'Deskripsi kondisi JenisSampah kota wajib diisi.',
            'deskripsi.max' => 'Deskripsi maksimal 2000 karakter.',
            'foto_bukti.image' => 'File bukti harus berupa gambar yang valid.',
            'foto_bukti.mimes' => 'Format foto bukti wajib JPG, JPEG, atau PNG.',
            'foto_bukti.max' => 'Ukuran foto bukti maksimal 2 MB.',
        ];
    }
}
