// client/src/services/familyAuth.js (新規作成)

import axios from 'axios';

// ★ 家族グループ作成とユーザー登録を同時に行うAPI関数
export const registerAndCreateFamily = async ({ familyName, nickname, role, familyId, avatar }) => {
  try {
    const response = await axios.post('/api/auth/register', {
      name: familyName,         // familiesテーブルの name (家族名)
      user_name: nickname,      // usersテーブルの username (ニックネーム)
      role: role,               // usersテーブルの role (続柄・関係)
      family_id: familyId,      // 共通の family_id
      icon_emoji: avatar,       // usersテーブルの icon_emoji
    });
    
    // 成功時: サーバーからのデータ (user, family情報) を返す
    return response.data;

  } catch (error) {
    // サーバーが返すエラーメッセージを取得してスロー
    const errorMessage = error.response?.data?.message || '家族の作成と登録に失敗しました。';
    throw new Error(errorMessage);
  }
};

// ★ 既存の家族グループに参加するAPI関数
export const joinExistingFamily = async ({ familyId, nickname, role, avatar }) => {
  try {
    const response = await axios.post('/api/auth/join', {
      family_id: familyId,      // 参加する family_id
      user_name: nickname,      // usersテーブルの username (ニックネーム)
      role: role,               // usersテーブルの role (続柄・関係)
      icon_emoji: avatar,       // usersテーブルの icon_emoji
    });
    
    // 成功時: サーバーからのデータ (user, family情報) を返す
    return response.data;

  } catch (error) {
    // サーバーが返すエラーメッセージを取得してスロー
    const errorMessage = error.response?.data?.message || '家族への参加に失敗しました。';
    throw new Error(errorMessage);
  }
};