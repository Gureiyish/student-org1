<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureSessionAuthListeners();

        // Implicitly grant Super Admin and system_admin all permissions via Gate::before
        Gate::before(function ($user, $ability) {
            return ($user->hasRole('Super Admin') || $user->role === 'system_admin') ? true : null;
        });
    }

    /**
     * Store authentication status, user ID, and role in session upon login,
     * and clear them upon logout.
     */
    protected function configureSessionAuthListeners(): void
    {
        Event::listen(Login::class, function (Login $event): void {
            if ($event->user && request()->hasSession()) {
                request()->session()->put([
                    'user_id' => $event->user->id,
                    'role' => $event->user->role,
                    'is_authenticated' => true,
                    'auth_status' => 'authenticated',
                ]);
            }
        });

        Event::listen(Logout::class, function (Logout $event): void {
            if (request()->hasSession()) {
                request()->session()->forget([
                    'user_id',
                    'role',
                    'is_authenticated',
                    'auth_status',
                ]);
            }
        });
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
