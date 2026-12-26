# Security Policy

> [!NOTE]
> **Umastagram** is a client-side fan project and UI mockup with **no backend database, server authentication, or remote user storage**. All edits and interactions stay locally inside the browser (`localStorage` and temporary session state).

## Supported Versions

| Version | Status |
| :--- | :---: |
| `0.3.x` (`main`) | Supported |
| `0.2.x` | Unsupported |
| `0.1.x` | Unsupported |

## Reporting a Vulnerability

> [!WARNING]
> **Please do not open a public issue** with exploit details.

| Step | Action |
| :---: | :--- |
| **1** | Submit a private report via [GitHub Security Advisories](https://github.com/AndraZero121/umastagram/security/advisories/new) or contact <https://andrazero121.my.id>. |
| **2** | Include reproduction steps, affected file/component, and expected vs actual impact. |

<details>
<summary><strong>Security practices in this repository</strong></summary>

<br>

| Practice | Implementation |
| :--- | :--- |
| **URL validation** | Profile links allow only `http:` / `https:` (`instagram.com` host check for Instagram field). |
| **Minimal external calls** | Read-only IP country lookup (`ipapi.co` / `api.country.is`) runs only when no manual language preference is stored; zero IP or location data is saved. |
| **No secrets** | Zero server API keys or credentials committed to the repository. |
| **Headers** | Static response security headers configured in [vercel.json](./vercel.json). |

</details>
