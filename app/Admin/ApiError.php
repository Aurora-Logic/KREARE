<?php

namespace App\Admin;

use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Exceptions\PostTooLargeException;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

/**
 * Every failure of the admin API in the one shape the panel reads:
 * { error: { code, message, fields } }. `message` is shown to people as it
 * is, so it is always written for them; internals never leak into it.
 */
final class ApiError
{
    public static function from(Throwable $e): JsonResponse
    {
        if ($e instanceof ValidationException) {
            $fields = array_map(fn (array $messages) => $messages[0], $e->errors());
            $message = count($fields) === 1 ? reset($fields) : 'Some fields need another look.';

            return self::make(422, 'invalid', $message, $fields);
        }

        if ($e instanceof AuthenticationException) {
            return self::make(401, 'unauthenticated', 'Sign in to carry on.');
        }

        if ($e instanceof ThrottleRequestsException) {
            return self::make(429, 'too_many', 'That was a lot of requests at once. Wait a minute and try again.');
        }

        if ($e instanceof PostTooLargeException) {
            return self::make(413, 'too_large', 'That file is too big to upload. Keep images under 6 MB.');
        }

        if ($e instanceof HttpExceptionInterface) {
            $status = $e->getStatusCode();
            $previous = $e->getPrevious();
            if ($previous instanceof ModelNotFoundException) {
                $thing = Str::of(class_basename($previous->getModel()))->snake(' ')->lower();

                return self::make(404, 'not_found', "That $thing no longer exists. Someone may have deleted it.");
            }

            return match ($status) {
                419 => self::make(419, 'csrf', 'The page was open a long while. Try that again.'),
                404 => self::make(404, 'not_found', $e->getMessage() ?: 'That no longer exists.'),
                403 => self::make(403, 'forbidden', $e->getMessage() ?: 'Your account can’t do that.'),
                default => self::make($status, 'http_'.$status, $status < 500 && $e->getMessage() ? $e->getMessage() : self::serverMessage()),
            };
        }

        return self::make(500, 'server_error', self::serverMessage());
    }

    private static function serverMessage(): string
    {
        return 'The server hit a problem and nothing was saved. Try again; if it keeps happening, tell your developer.';
    }

    private static function make(int $status, string $code, string $message, array $fields = []): JsonResponse
    {
        return response()->json(['error' => ['code' => $code, 'message' => $message, 'fields' => (object) $fields]], $status);
    }
}
