<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MessageController extends Controller
{
    // Get inbox for current user
    public function index(Request $request)
    {
        $user = $request->user();
        $messages = Message::where('receiver_id', $user->id)
            ->with('sender:id,full_name,email')
            ->orderBy('created_at', 'desc')
            ->paginate(15);
        
        return response()->json($messages);
    }

    // Get sent messages
    public function sent(Request $request)
    {
        $user = $request->user();
        $messages = Message::where('sender_id', $user->id)
            ->with('receiver:id,full_name,email')
            ->orderBy('created_at', 'desc')
            ->paginate(15);
            
        return response()->json($messages);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'receiver_id' => 'required|exists:users,id',
            'subject' => 'required|string|max:255',
            'body' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $message = Message::create([
            'sender_id' => $request->user()->id,
            'receiver_id' => $request->receiver_id,
            'subject' => $request->subject,
            'body' => $request->body,
        ]);

        return response()->json(['message' => 'Message sent successfully', 'data' => $message], 201);
    }

    public function show($id)
    {
        $message = Message::with(['sender:id,full_name,email', 'receiver:id,full_name,email'])->find($id);
        
        if (!$message) {
            return response()->json(['message' => 'Message not found'], 404);
        }

        // Check if user is participant
        $user = request()->user();
        if ($message->sender_id !== $user->id && $message->receiver_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Mark as read if receiver
        if ($message->receiver_id === $user->id && !$message->read_at) {
            $message->update(['read_at' => now()]);
        }

        return response()->json($message);
    }

    public function destroy($id)
    {
        $message = Message::find($id);
        
        if (!$message) {
            return response()->json(['message' => 'Message not found'], 404);
        }

        // Allow deletion if user is sender or receiver (for now, simple deletion)
        // Ideally should implement soft deletes or "deleted_by_sender/receiver" flags
        $user = request()->user();
        if ($message->sender_id !== $user->id && $message->receiver_id !== $user->id) {
             return response()->json(['message' => 'Unauthorized'], 403);
        }

        $message->delete();

        return response()->json(['message' => 'Message deleted successfully']);
    }

    // Helper to search users for messaging
    public function searchUsers(Request $request)
    {
        $search = $request->query('q');
        if (!$search) {
            return response()->json([]);
        }

        $users = User::where('full_name', 'like', "%{$search}%")
            ->orWhere('email', 'like', "%{$search}%")
            ->limit(10)
            ->get(['id', 'full_name', 'email', 'role']);

        return response()->json($users);
    }
}
