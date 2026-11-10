<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    public function createApplication()
    {
        $app = parent::createApplication();

        // Abort before RefreshDatabase can run against any persistent database.
        if ($app['config']['database.default'] !== 'sqlite'
            || $app['config']['database.connections.sqlite.database'] !== ':memory:') {
            throw new \LogicException('Tests must use in-memory SQLite. Refusing to touch a persistent database.');
        }

        return $app;
    }
}
