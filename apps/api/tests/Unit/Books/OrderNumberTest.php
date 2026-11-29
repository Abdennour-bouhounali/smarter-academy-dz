<?php

namespace Tests\Unit\Books;

use App\Domain\Books\OrderNumber;
use PHPUnit\Framework\TestCase;

/** Les numéros de commande courts (BOOKS_STORE.md §2sexies) : 100 par lettre, puis AA… */
class OrderNumberTest extends TestCase
{
    public function test_les_bords(): void
    {
        $this->assertSame('A-001', OrderNumber::format(1));
        $this->assertSame('A-100', OrderNumber::format(100));
        $this->assertSame('B-001', OrderNumber::format(101));
        $this->assertSame('Z-100', OrderNumber::format(2600));
        $this->assertSame('AA-001', OrderNumber::format(2601));
        $this->assertSame('AB-001', OrderNumber::format(2701));
    }

    public function test_parse_est_l_inverse_et_refuse_les_autres_formes(): void
    {
        foreach ([1, 99, 100, 101, 2600, 2601, 70000] as $n) {
            $this->assertSame($n, OrderNumber::parse(OrderNumber::format($n)));
        }
        $this->assertNull(OrderNumber::parse('BK-261128-KAEH'));
        $this->assertNull(OrderNumber::parse('DRAFT-ABC'));
        $this->assertNull(OrderNumber::parse('A-000'));
        $this->assertNull(OrderNumber::parse('A-101'));
    }

    public function test_une_reference_provisoire_n_est_pas_un_numero(): void
    {
        $this->assertTrue(OrderNumber::isProvisional(OrderNumber::provisional()));
        $this->assertNull(OrderNumber::parse(OrderNumber::provisional()));
        $this->assertFalse(OrderNumber::isProvisional('A-001'));
    }

    public function test_zero_est_refuse(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        OrderNumber::format(0);
    }
}
