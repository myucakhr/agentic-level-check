# X 投稿案（agentic-level-check）

作成日: 2026-09-15。デイリーノートの X 投稿下書き欄に貼れば、x-scheduler の朝の選別に乗る。URL は公開リポ作成後に確定（仮: https://github.com/myucakhr/agentic-level-check）。

## 案A: 自分の結果カード画像つき（初回投稿）

画像の添付は不要。本文の URL を結果 URL（https://agentic-level-check.myucakhr.workers.dev/r?l=7&rk=A&v=5,5,5,4,4,3&t=cc&d=2026-09-15&p=1）にすると、X がカード画像を自動で付ける。リポジトリ URL は結果ページの中にある

```
Claude Code歴9ヶ月。hook41本、スキル106個、launchd33本を積んで、AIに自分の環境を採点させたら「レベル7／8」だった。

足りなかったのは、複数エージェントが人の指示なしに協調してマージまで進む仕組み（レベル8）。

自分の環境を1コマンドで診断できるプロンプトを公開した
https://github.com/myucakhr/agentic-level-check
#AgenticLevel
```

## 案B: 1コマンド訴求

```
自分がAI開発の8段階のどこにいるか、質問に答えるんじゃなくてAIに環境を読ませて判定させる。

claude "$(curl -sL https://raw.githubusercontent.com/myucakhr/agentic-level-check/main/PROMPT.md)"

これだけ。CLAUDE.md・hook・MCP・launchdの実物を見て採点して、スクショ用カード付きHTMLを吐く。
#AgenticLevel
```

## 案C: 自己開示（レベル7でも足りなかった3つ）

```
AIに自分の開発環境を面接官の厳しさで採点させたら、レベル7でも容赦なかった。

・Python 8万行にテスト9本
・壊れたMCPリポを2週間放置
・「全部OK」で承認して検証を飛ばす癖

耳が痛いが全部事実。自分の環境を診断するプロンプト
https://github.com/myucakhr/agentic-level-check
```

## 補足

- 3案とも140字を超える場合は、URL 行を残して本文を削る
- 結果カードは Worker が生成する（`https://agentic-level-check.myucakhr.workers.dev/card.png?l=7&rk=A&v=5,5,5,4,4,3&t=cc&d=2026-09-15&p=1`）。画像ファイルを手元に置く必要はない
- 出典（Bassim Eledath の原典記事）はリポジトリの README と結果 HTML の脚注に入っている。投稿本文には入れない
