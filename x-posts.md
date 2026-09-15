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

## 案D: 非エンジニア向け紹介（本文＋返信の2段・2026-09-15 採用）

本文（末尾の結果 URL でカードが付く）:

```
「自分がAIをどこまで使いこなせているか、正直わかわかない」

いつも使っているAIに「私の環境を採点して」と頼める診断を作りました。
質問にポチポチ答える形ではありません。AIがあなたのパソコンの設定やAIの使い方の履歴を実際に読んで、8段階のどこにいるかを判定します。

見ているのは、たとえばこの4つです。
①ルールをAIに渡しているか
②同じ頼み方を使い回せているか
③AIの作業を自動で止める仕組みがあるか
④人が見ていない時間もAIが動いているか

私はレベル7でした。足りなかったのは、複数のAI同士が人の指示なしに協力する最後の1段です。

エンジニアじゃなくても大丈夫です。いつものAIに「このページの診断ツールを実行して」と頼むだけ。やり方は返信に書きます。
結果はカード1枚で出るので、そのままXに貼れます。
https://agentic-level-check.myucakhr.workers.dev/r?l=7&rk=A&v=5,5,5,4,4,2&t=cc&d=2026-09-15&p=1
```

返信（本文にぶら下げる）:

```
診断のやり方は1行です。
いつも使っているAI（Claude Code、Codex、ChatGPT など）に、こう伝えてください。

「https://github.com/myucakhr/agentic-level-check の診断ツールを実行して」

AIがページを読んで手順どおりに動き、結果をカード1枚で出します。ChatGPT のようにファイルを読めないAIでは、8つの質問に答える形になります。
読み取り専用で動き、パスワードやメールアドレスは結果に書きません。
枠組みは Bassim Eledath さんの "The 8 Levels of Agentic Engineering" を元にした非公式の診断です。
原典 → https://www.bassimeledath.com/blog/levels-of-agentic-engineering
```
