import React from "react";
import { Gem } from "lucide-react";
import { PasswordLoginForm } from "../components/PasswordLoginForm";
import s from "./login.module.css";

export default function Login() {
  return <main className={s.page}>
    <title>Đăng nhập – Vàng Bạc Kim Phát</title>
    <div className={s.card}>
      <Gem size={44} />
      <h1>VÀNG BẠC KIM PHÁT</h1>
      <h2>Đăng nhập quản trị cửa hàng</h2>
      <p>Dùng tài khoản đã được cấp quyền. Nếu đây là lần đầu, chọn Quên mật khẩu để tạo mật khẩu qua email.</p>
      <PasswordLoginForm />
    </div>
  </main>;
}