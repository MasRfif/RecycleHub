<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case nasabah= 'nasabah';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::nasabah=> 'nasabah',
        };
    }
}
