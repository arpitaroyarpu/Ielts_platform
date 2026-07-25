<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Setting;

class SettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            // General Settings
            [
                'key' => 'site_name',
                'value' => 'IELTS Prep Platform',
                'group' => 'general',
                'type' => 'string',
                'label' => 'Site Name',
                'description' => 'The name of the platform displayed in title bars and emails.'
            ],
            [
                'key' => 'site_description',
                'value' => 'The ultimate platform for IELTS preparation.',
                'group' => 'general',
                'type' => 'string',
                'label' => 'Site Description',
                'description' => 'Used for SEO and meta tags.'
            ],
            [
                'key' => 'maintenance_mode',
                'value' => '0',
                'group' => 'general',
                'type' => 'boolean',
                'label' => 'Maintenance Mode',
                'description' => 'Put the site in maintenance mode. Only admins can access.'
            ],
            
            // Contact Information
            [
                'key' => 'support_email',
                'value' => 'support@ielts-prep.com',
                'group' => 'contact',
                'type' => 'string',
                'label' => 'Support Email',
                'description' => 'Email address displayed for support inquiries.'
            ],
            [
                'key' => 'support_phone',
                'value' => '+1 (555) 123-4567',
                'group' => 'contact',
                'type' => 'string',
                'label' => 'Support Phone',
                'description' => 'Phone number for support.'
            ],
            [
                'key' => 'address',
                'value' => '123 Education Lane, Learning City, ED 10101',
                'group' => 'contact',
                'type' => 'text',
                'label' => 'Address',
                'description' => 'Physical address of the organization.'
            ],

            // Social Media
            [
                'key' => 'facebook_url',
                'value' => '',
                'group' => 'social',
                'type' => 'string',
                'label' => 'Facebook URL',
                'description' => 'Link to Facebook page.'
            ],
            [
                'key' => 'twitter_url',
                'value' => '',
                'group' => 'social',
                'type' => 'string',
                'label' => 'Twitter URL',
                'description' => 'Link to Twitter profile.'
            ],
            [
                'key' => 'instagram_url',
                'value' => '',
                'group' => 'social',
                'type' => 'string',
                'label' => 'Instagram URL',
                'description' => 'Link to Instagram profile.'
            ],
            [
                'key' => 'linkedin_url',
                'value' => '',
                'group' => 'social',
                'type' => 'string',
                'label' => 'LinkedIn URL',
                'description' => 'Link to LinkedIn page.'
            ],

            // System
            [
                'key' => 'default_language',
                'value' => 'en',
                'group' => 'system',
                'type' => 'string',
                'label' => 'Default Language',
                'description' => 'Default language for the application.'
            ],
            [
                'key' => 'timezone',
                'value' => 'UTC',
                'group' => 'system',
                'type' => 'string',
                'label' => 'Timezone',
                'description' => 'System default timezone.'
            ],
        ];

        foreach ($settings as $setting) {
            Setting::firstOrCreate(['key' => $setting['key']], $setting);
        }
    }
}
