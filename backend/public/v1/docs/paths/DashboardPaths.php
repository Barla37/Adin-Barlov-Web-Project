<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of rest/routes/DashboardRoutes.php.
 */
class DashboardPaths
{
    #[OA\Get(
        path: '/dashboard',
        tags: ['dashboard'],
        summary: 'Dashboard data (admin: statistics of the gym, member: own membership and bookings)',
        responses: [
            new OA\Response(response: 200, description: 'Data for the dashboard', content: new OA\JsonContent(ref: '#/components/schemas/Dashboard')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function getDashboard() {}
}
