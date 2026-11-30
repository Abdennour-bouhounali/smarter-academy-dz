<?php

namespace App\Domain\Books\Carrier;

use RuntimeException;

/**
 * Un refus ou une panne du transporteur, avec un message lisible par l'administration.
 * `unknownOutcome` : la requête est partie mais la réponse n'est pas revenue — on ne sait
 * pas si le transporteur a agi (une création ne se rejoue pas à l'aveugle).
 */
class CarrierException extends RuntimeException
{
    public function __construct(string $message, public readonly bool $unknownOutcome = false)
    {
        parent::__construct($message);
    }
}
