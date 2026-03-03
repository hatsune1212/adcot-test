export type UserStatus = "active" | "inactive" | "banned";

export type Gender = "man" | "woman" | "other";

export type UserDetail = {
  id: number;
  email: string;
  password: string;
  firstName: string;
  familyName: string;
  firstNameKana: string;
  familyNameKana: string;
  birthday: Date;
  gender: Gender;
  tel: string;
};

// 認証コード送信用サーバーアクションのペイロード
export type SendUserEmailVerificationCodePayload = {
  email: string;
};

// 認証コード検証 + ユーザー作成用サーバーアクションのペイロード
export type CreateUserWithCodePayload = {
  email: string;
  code: string;
  password: string;
  lastName: string;
  firstName: string;
  lastKana: string;
  firstKana: string;
  birthYear: string;
  birthMonth: string;
  birthDay: string;
  gender: Gender;
  phone: string;
};