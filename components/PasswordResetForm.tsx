import React, { useState } from "react";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
  useForm,
} from "./Form";
import { Input } from "./Input";
import { Button } from "./Button";
import styles from "./PasswordResetForm.module.css";
import {
  schema as requestSchema,
  postRequestPasswordReset,
} from "../endpoints/auth/request_password_reset_POST.schema";
import { postResetPassword } from "../endpoints/auth/reset_password_POST.schema";

const codeSchema = z.object({
  code: z.string().trim().min(1, "Nhập mã trong email"),
  newPassword: z.string().min(8, "Dùng ít nhất 8 ký tự"),
  confirmPassword: z.string().min(1, "Nhập lại mật khẩu mới"),
});

interface PasswordResetFormProps {
  className?: string;
  defaultEmail?: string;
  /** Called after the password was changed (e.g. go back to the login form). */
  onDone: () => void;
  onCancel: () => void;
}

export const PasswordResetForm: React.FC<PasswordResetFormProps> = ({
  className,
  defaultEmail = "",
  onDone,
  onCancel,
}) => {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailForm = useForm({
    defaultValues: { email: defaultEmail },
    schema: requestSchema,
  });
  const codeForm = useForm({
    defaultValues: { code: "", newPassword: "", confirmPassword: "" },
    schema: codeSchema,
  });

  const sendCode = async (email: string) => {
    setError(null);
    setIsLoading(true);
    try {
      await postRequestPasswordReset({ email });
      setSentTo(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không gửi được mã xác nhận");
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (data: z.infer<typeof codeSchema>) => {
    if (!sentTo) return;
    if (data.newPassword !== data.confirmPassword) {
      setError("Hai mật khẩu không khớp.");
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await postResetPassword({
        email: sentTo,
        code: data.code,
        newPassword: data.newPassword,
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể đặt lại mật khẩu");
    } finally {
      setIsLoading(false);
    }
  };

  if (!sentTo) {
    return (
      <Form {...emailForm}>
        <form
          onSubmit={emailForm.handleSubmit((data) => sendCode(data.email))}
          className={`${styles.form} ${className || ""}`}
        >
          <p className={styles.intro}>
            Nhập email tài khoản để nhận mã đặt mật khẩu mới.
          </p>
          {error && <div className={styles.errorMessage}>{error}</div>}
          <FormItem name="email">
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input
                type="email"
                autoComplete="email"
                placeholder="email của bạn"
                disabled={isLoading}
                value={emailForm.values.email}
                onChange={(e) =>
                  emailForm.setValues((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
          <Button type="submit" disabled={isLoading} className={styles.submitButton}>
            {isLoading ? "Đang gửi..." : "Gửi mã xác nhận"}
          </Button>
          <button type="button" className={styles.linkButton} onClick={onCancel}>
            Quay về đăng nhập
          </button>
        </form>
      </Form>
    );
  }

  return (
    <Form {...codeForm}>
      <form
        onSubmit={codeForm.handleSubmit(resetPassword)}
        className={`${styles.form} ${className || ""}`}
      >
        <p className={styles.intro}>
          Nếu tài khoản {sentTo} tồn tại, mã xác nhận sẽ được gửi. Mã có hiệu lực trong 15 phút.
        </p>
        {error && <div className={styles.errorMessage}>{error}</div>}
        <FormItem name="code">
          <FormLabel>Mã xác nhận</FormLabel>
          <FormControl>
            <Input
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="12345678"
              disabled={isLoading}
              value={codeForm.values.code}
              onChange={(e) =>
                codeForm.setValues((prev) => ({ ...prev, code: e.target.value }))
              }
            />
          </FormControl>
          <FormMessage />
        </FormItem>
        <FormItem name="newPassword">
          <FormLabel>Mật khẩu mới</FormLabel>
          <FormControl>
            <Input
              type="password"
              autoComplete="new-password"
              disabled={isLoading}
              value={codeForm.values.newPassword}
              onChange={(e) =>
                codeForm.setValues((prev) => ({ ...prev, newPassword: e.target.value }))
              }
            />
          </FormControl>
          <FormMessage />
        </FormItem>
        <FormItem name="confirmPassword">
          <FormLabel>Nhập lại mật khẩu mới</FormLabel>
          <FormControl>
            <Input
              type="password"
              autoComplete="new-password"
              disabled={isLoading}
              value={codeForm.values.confirmPassword}
              onChange={(e) =>
                codeForm.setValues((prev) => ({
                  ...prev,
                  confirmPassword: e.target.value,
                }))
              }
            />
          </FormControl>
          <FormMessage />
        </FormItem>
        <Button type="submit" disabled={isLoading} className={styles.submitButton}>
          {isLoading ? "Đang lưu..." : "Đặt mật khẩu mới"}
        </Button>
        <button
          type="button"
          className={styles.linkButton}
          disabled={isLoading}
          onClick={() => sendCode(sentTo)}
        >
          Gửi lại mã
        </button>
        <button type="button" className={styles.linkButton} onClick={onCancel}>
          Quay về đăng nhập
        </button>
      </form>
    </Form>
  );
};
