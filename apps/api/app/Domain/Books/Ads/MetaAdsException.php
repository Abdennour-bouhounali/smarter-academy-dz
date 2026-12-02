<?php

namespace App\Domain\Books\Ads;

use RuntimeException;

/**
 * Un refus ou une panne de Meta, avec un message lisible par l'administration — qui ne porte
 * JAMAIS le jeton (MetaAds le retire de tout message avant de lever).
 */
class MetaAdsException extends RuntimeException {}
