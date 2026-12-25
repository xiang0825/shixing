"""手机通知：早上一次、晚上一次，叫醒手机上的 sw.js。
只送一个空的「醒来」，不带任何内容；手机自己去读最新的价钱，跟存在手机里的清单比，所以清单不会离开手机。
要两个 GitHub secret：VAPID_KEY（私钥）、PUSH_SUBS（订阅网址，一行一个）。没有就什么都不做。"""
import base64, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
from common import *

公钥文件 = os.path.join(ROOT, "site", "push.pub")
码 = lambda b: base64.urlsafe_b64encode(b).decode().rstrip("=")


def 签(源, 钥):
    """VAPID：ES256 的 JWT，用 openssl 签，不用装别的东西。"""
    头 = 码(json.dumps({"typ": "JWT", "alg": "ES256"}).encode()) + "." + 码(json.dumps({"aud": 源, "exp": int(time.time()) + 6 * 3600, "sub": "https://xiang0825.github.io"}).encode())
    with tempfile.NamedTemporaryFile("w", suffix=".pem") as f:
        os.chmod(f.name, 0o600); f.write(钥); f.flush()
        d = subprocess.run(["openssl", "dgst", "-sha256", "-sign", f.name], input=头.encode(), capture_output=True, check=True).stdout
    # DER → r|s 各 32 字节
    i = 4 if d[1] < 128 else 5
    r = d[i:i + d[i - 1]]; s = d[i + d[i - 1] + 2:]
    return 头 + "." + 码(r.lstrip(b"\0").rjust(32, b"\0") + s.lstrip(b"\0").rjust(32, b"\0"))


def run(硬送=False):
    钥, 订 = os.environ.get("VAPID_KEY", ""), [x.strip() for x in os.environ.get("PUSH_SUBS", "").split() if x.strip().startswith("https://")]
    if not 钥 or not 订:
        print("通知：还没有人开，跳过"); return
    n, 状 = now(), load("push/push.json", {})
    段 = "早" if 7 <= n.hour < 12 else "晚" if 19 <= n.hour < 23 else ""
    号 = today() + 段
    if not 硬送 and (not 段 or 状.get("last") == 号):
        print("通知：这一段送过了或还没到时间"); return
    with open(公钥文件, encoding="utf-8") as f:
        公 = f.read().strip()
    好 = 0
    for u in 订:
        源 = "%s://%s" % urllib.parse.urlsplit(u)[:2]
        try:
            q = urllib.request.Request(u, data=b"", method="POST", headers={"TTL": "36000", "Urgency": "normal", "Content-Length": "0", "Authorization": "vapid t=%s, k=%s" % (签(源, 钥), 公)})
            with urllib.request.urlopen(q, timeout=30) as r:
                好 += r.status in (200, 201, 202)
        except urllib.error.HTTPError as e:
            print("通知：一个送不到（%d）%s" % (e.code, "，这个订阅过期了" if e.code in (404, 410) else ""))
        except Exception as e:
            print("通知：送不到", type(e).__name__)
    if not 好:
        print("通知：一个都没送到，下次再试"); return
    状["last"] = 号
    save("push/push.json", 状)
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as f:
            f.write("sent=true\n")
    print("通知：送出 %d / %d" % (好, len(订)))


if __name__ == "__main__":
    run(sys.argv[1:] == ["现在"])
