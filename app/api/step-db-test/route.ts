export async function GET() {
  // Step 1: Just return a simple response to verify the route works
  return new Response(
    JSON.stringify({
      step: 1,
      message: "Basic route is working",
      timestamp: new Date().toISOString(),
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
    },
  )
}
