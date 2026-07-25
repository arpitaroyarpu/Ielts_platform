<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TestGraded extends Notification
{
    use Queueable;

    protected $testResult;

    /**
     * Create a new notification instance.
     */
    public function __construct($testResult)
    {
        $this->testResult = $testResult;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $testName = $this->testResult->test->title ?? 'IELTS Test';
        return (new MailMessage)
            ->subject('Your IELTS Test Results are Ready!')
            ->line('Your recent ' . $testName . ' has been graded.')
            ->line('Overall Band Score: ' . $this->testResult->overall_band_score)
            ->action('View Full Results', url('/student/results/' . $this->testResult->id))
            ->line('Thank you for practicing with us!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'test_result_id' => $this->testResult->id,
            'test_title' => $this->testResult->test->title ?? 'IELTS Test',
            'overall_band_score' => $this->testResult->overall_band_score,
            'message' => 'Your test results are ready! Overall Band Score: ' . $this->testResult->overall_band_score,
            'type' => 'test_graded'
        ];
    }
}
