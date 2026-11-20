<?php

namespace Modules\JenisSampah\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateJenisSampahRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'kode_jenis'=> ['required','String','max:100'],
            'nama_Jenis' => ['required', 'string', 'max:255'],
            'kategori' => ['required', 'string', 'max:255'],
            'harga_per_kg'=>['decimal','max:255'],
            'deskripsi' => ['nullable', 'string', 'max:2000'],
            
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
         return [
            'nama_Jenis.required' => 'Nama Jenis kota wajib diisi.',
            'nama_Jenis.max' => 'Nama Jenis sampah maksimal 255 karakter.',
            'kategori.required' => 'Nama kelurahan wajib diisi.',
            'kategori.max' => 'Nama kelurahan maksimal 255 karakter.',
            'harga_per_kg.decimal' => 'harga JenisSampah harus sesuai.',
            'harga_per_kg.min' => 'harga JenisSampah minimal 0.',
        ];
    }
}
