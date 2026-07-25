<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    /**
     * Get all settings grouped by group name.
     */
    public function index()
    {
        $settings = Setting::all()->groupBy('group');
        return response()->json($settings);
    }

    /**
     * Update settings.
     */
    public function update(Request $request)
    {
        $data = $request->all();
        $updated = 0;

        foreach ($data as $key => $value) {
            // Find setting by key
            $setting = Setting::where('key', $key)->first();
            
            if ($setting) {
                // If boolean type, ensure value is 0 or 1
                if ($setting->type === 'boolean') {
                    $value = filter_var($value, FILTER_VALIDATE_BOOLEAN) ? '1' : '0';
                }

                $setting->value = $value;
                $setting->save();
                $updated++;
            }
        }

        return response()->json([
            'message' => "Successfully updated $updated settings.",
            'settings' => Setting::all()->groupBy('group')
        ]);
    }
}
