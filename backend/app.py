# -*- coding: utf-8 -*-
"""
净网小卫士 · 校园网络安全科普自测平台（后端留存版）

说明：仓库根目录的静态页面为线上演示版本；本 backend 目录为 Flask + SQLite
后端实现留存，提供题库读取、答卷判分与密码强度校验接口。本地运行方式见同目录 README.md。
"""
import re
import sqlite3
from flask import Flask, jsonify, request

app = Flask(__name__)
DB_PATH = "netsec.db"

QUESTIONS = [
    {
        "q": "收到一条短信，称“校园卡异常需点链接激活”，最稳妥的做法是？",
        "options": ["立刻点链接按提示填写信息", "先通过学校官方渠道核实，不点陌生链接", "把短信转发给同学帮忙判断", "回复短信询问对方身份"],
        "answer": 1,
        "explain": "来路不明的激活、欠费链接多为钓鱼链接，应通过学校官网、官方群或营业厅等正规渠道核实。"
    },
    {
        "q": "下列哪个密码相对最安全？",
        "options": ["123456", "zhangsan123", "K7#m2!pQ9$vR", "20060101"],
        "answer": 2,
        "explain": "强密码应长度足够并混合大小写、数字和符号；姓名拼音、生日、纯数字都容易被破解。"
    },
    {
        "q": "在没有密码的公共 Wi-Fi 环境下，更合适的做法是？",
        "options": ["登录网银完成转账", "登录常用社交账号聊天即可", "尽量不登录账号、不做支付操作", "连接后随便填写个人信息"],
        "answer": 2,
        "explain": "公共免密网络存在被窃听风险，敏感操作和账号登录应尽量使用手机流量或可信网络。"
    },
    {
        "q": "下面哪项信息不适合填进陌生网页表单？",
        "options": ["公开的学校名称", "身份证号和短信验证码", "常用昵称", "所在城市"],
        "answer": 1,
        "explain": "身份证号、验证码属于敏感身份信息，泄露后可能被用于冒名注册或诈骗。"
    },
    {
        "q": "网上有人称“帮忙代办证书、先交报名费”，正确处理是？",
        "options": ["马上转账抢占名额", "先转账再看对方是否办事", "通过正规渠道核实，不向私人账户汇款", "把自己的账号密码借给对方代办"],
        "answer": 2,
        "explain": "代办、代考类要求先缴费的多为诈骗，缴费前务必通过官方渠道核实，不向私人账户转账。"
    },
    {
        "q": "浏览器突然弹出“您的电脑已中毒，点击立即查杀”，应当？",
        "options": ["点击弹窗里的按钮下载杀毒", "关闭弹窗，不下载其中的安装包", "按弹窗提示输入手机号", "反复点击弹窗直到消失"],
        "answer": 1,
        "explain": "这类弹窗常是引流广告或木马入口，正确做法是关闭页面，需要杀毒时使用正规安全软件。"
    },
    {
        "q": "关于短信验证码，下列说法正确的是？",
        "options": ["验证码可以告诉自称客服的人", "验证码等同于一次性密码，不能透露给他人", "验证码可以填到任何索要的页面", "验证码和密码可以设成同一个"],
        "answer": 1,
        "explain": "验证码用于身份校验，任何人索要验证码都应拒绝，泄露后可能导致账号被盗用。"
    },
    {
        "q": "收到“辅导员”在群里发的缴费通知，最稳妥的确认方式是？",
        "options": ["群里有人附和就直接缴费", "私下转账给通知里的账户", "电话或当面与辅导员本人核实", "先缴一部分看后续"],
        "answer": 2,
        "explain": "群昵称和头像可以被仿冒，涉及缴费必须通过电话、当面等可确认身份的方式核实。"
    },
    {
        "q": "下列哪种行为容易造成账号被盗？",
        "options": ["不同重要账号使用不同密码", "在多个网站复用同一个密码", "开启登录二次验证", "定期更换密码"],
        "answer": 1,
        "explain": "一处网站泄露密码后，复用密码会导致其他账号被撞库登录；重要账号应分别设密码并开启二次验证。"
    },
    {
        "q": "发现自己不小心点了钓鱼链接并填了密码，第一步应当？",
        "options": ["装作没发生", "立即修改对应账号密码，并检查账号有无异常操作", "再点回去看看", "把密码写在备忘录里"],
        "answer": 1,
        "explain": "泄露后应第一时间修改密码、检查登录记录和绑定信息，必要时冻结账号并告知身边人防诈骗。"
    }
]

WEAK_PASSWORDS = {"123456", "password", "qwerty", "111111", "abc123", "123456789", "admin", "iloveyou"}


def init_db():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        "CREATE TABLE IF NOT EXISTS answers (id INTEGER PRIMARY KEY AUTOINCREMENT, question_id INTEGER, chosen INTEGER, correct INTEGER)"
    )
    conn.commit()
    conn.close()


@app.route("/api/questions", methods=["GET"])
def get_questions():
    # 返回题库，不暴露正确答案
    safe = [{"q": item["q"], "options": item["options"]} for item in QUESTIONS]
    return jsonify({"questions": safe})


@app.route("/api/check", methods=["POST"])
def check_answers():
    data = request.get_json(force=True, silent=True) or {}
    answers = data.get("answers", [])
    score = 0
    detail = []
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    for idx, item in enumerate(QUESTIONS):
        chosen = answers[idx] if idx < len(answers) else -1
        is_correct = chosen == item["answer"]
        if is_correct:
            score += 1
        cur.execute("INSERT INTO answers (question_id, chosen, correct) VALUES (?, ?, ?)",
                    (idx, chosen, int(is_correct)))
        detail.append({"question": item["q"], "chosen": chosen, "correct": is_correct, "explain": item["explain"]})
    conn.commit()
    conn.close()
    return jsonify({"score": score, "total": len(QUESTIONS), "detail": detail})


@app.route("/api/pwd-check", methods=["POST"])
def pwd_check():
    data = request.get_json(force=True, silent=True) or {}
    pwd = data.get("password", "")
    if not pwd:
        return jsonify({"level": 0, "text": "尚未输入"})
    score = 0
    if len(pwd) >= 8:
        score += 1
    if len(pwd) >= 12:
        score += 1
    if re.search(r"[a-z]", pwd) and re.search(r"[A-Z]", pwd):
        score += 1
    if re.search(r"\d", pwd):
        score += 1
    if re.search(r"[^a-zA-Z0-9]", pwd):
        score += 1
    if pwd.lower() in WEAK_PASSWORDS or re.fullmatch(r"\d+", pwd) or re.fullmatch(r"(.)\1+", pwd):
        return jsonify({"level": 1, "text": "弱：属于常见或纯数字/重复密码，极易被猜到，请更换。"})
    if score <= 2:
        return jsonify({"level": 1, "text": "弱：长度不足或字符类型单一，建议加长并混合数字与符号。"})
    if score <= 3:
        return jsonify({"level": 2, "text": "中：有一定强度，可再增加长度和字符种类。"})
    return jsonify({"level": 3, "text": "强：长度和字符组合较好，注意不同账号不要复用。"})


if __name__ == "__main__":
    init_db()
    app.run(host="127.0.0.1", port=5000, debug=True)
