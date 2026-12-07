<?php

namespace App\Http\Controllers;

use App\Models\MasterRule;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MasterRulebookController extends Controller
{
    /**
     * Display the official university master rulebook.
     */
    public function index(Request $request): Response
    {
        $rules = MasterRule::orderBy('display_order')->get();
        $user = $request->user();

        return Inertia::render('portal/rulebook/index', [
            'rules' => $rules,
            'isAdmin' => $user->isAdmin(),
        ]);
    }
}
