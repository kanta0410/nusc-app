async function testLogin() {
  const password = process.env.INITIAL_PASSWORD;
  const name = process.env.TEST_LOGIN_NAME ?? "管理者太郎";
  if (!password) {
    console.error("INITIAL_PASSWORD is not set");
    process.exit(1);
  }

  const res = await fetch("http://localhost:3000/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "login",
      name,
      password,
    }),
  });

  const data = await res.json();
  console.log("Status:", res.status);
  console.log("Role:", data.role ?? "");
  console.log("Ok:", Boolean(data.ok));
}

testLogin().catch((error) => {
  console.error(error instanceof Error ? error.message : "login test failed");
  process.exit(1);
});
