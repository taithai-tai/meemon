const LIFF_ID = "2008685502-15M0VarU";
const loginButton = document.getElementById("loginBtn");
const status = document.getElementById("loginStatus");

async function initializeLogin() {
  try {
    await liff.init({ liffId: LIFF_ID });

    if (liff.isLoggedIn()) {
      const profile = await liff.getProfile();
      localStorage.setItem("meemon_line_user", JSON.stringify({
        userId: profile.userId,
        name: profile.displayName,
        picture: profile.pictureUrl,
      }));
      location.replace("./draw.html");
      return;
    }

    loginButton.disabled = false;
    status.textContent = "";
    loginButton.addEventListener("click", () => {
      const redirectUri = new URL("./", location.href).href;
      try {
        liff.login({ redirectUri });
      } catch {
        status.textContent = "เปิด LINE ไม่สำเร็จ กรุณาลองใหม่";
      }
    });
  } catch {
    status.textContent = "เชื่อมต่อ LINE ไม่สำเร็จ กรุณาลองโหลดหน้านี้ใหม่";
  }
}

initializeLogin();
