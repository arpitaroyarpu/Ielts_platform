<?php

namespace App\Traits;

use App\Models\SystemLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

trait SystemLoggable
{
    /**
     * Log a system event.
     *
     * @param string $level info, warning, error
     * @param string $event e.g. 'question_created'
     * @param string $message
     * @param array|null $context
     * @return void
     */
    protected function logSystemEvent(string $level, string $event, string $message, array $context = null)
    {
        try {
            SystemLog::create([
                'level' => $level,
                'event' => $event,
                'message' => $message,
                'context' => $context,
                'user_id' => Auth::id(),
                'ip_address' => Request::ip(),
                'user_agent' => Request::userAgent(),
            ]);
        } catch (\Exception $e) {
            // Fallback to standard Laravel log if database logging fails
            \Illuminate\Support\Facades\Log::error('Failed to write to system_logs table: ' . $e->getMessage(), [
                'original_event' => $event,
                'original_message' => $message
            ]);
        }
    }

    protected function logInfo(string $event, string $message, array $context = null)
    {
        $this->logSystemEvent('info', $event, $message, $context);
    }

    protected function logWarning(string $event, string $message, array $context = null)
    {
        $this->logSystemEvent('warning', $event, $message, $context);
    }

    protected function logError(string $event, string $message, array $context = null)
    {
        $this->logSystemEvent('error', $event, $message, $context);
    }
}
