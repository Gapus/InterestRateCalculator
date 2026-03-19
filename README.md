# 금리 계산기

예금, 적금, 대출, 파킹통장 이자를 한 번에 계산할 수 있는 React 기반 웹 앱입니다.

## 주요 기능

- 예금 계산기: 세전 이자, 세금, 세후 이자, 만기 수령액 계산
- 적금 계산기: 월 납입 기준 만기 수령액, 세후 이자 계산
- 대출 계산기: 원리금균등, 원금균등, 만기일시상환 방식 지원
- 파킹통장 계산기: 예치 일수 및 우대이율(복수 입력) 반영 계산
- 금액 표시: 원화 콤마 표기 + 한글 금액(예: 금 일천만원)

## 기술 스택

- React 19
- Vite 8
- ESLint 9

## 시작하기

### 1) 설치

```bash
npm install
```

### 2) 개발 서버 실행

```bash
npm run dev
```

브라우저에서 출력된 로컬 주소(기본값 `http://localhost:5173`)로 접속합니다.

### 3) 빌드

```bash
npm run build
```

### 4) 빌드 결과 미리보기

```bash
npm run preview
```

### 5) 린트 검사

```bash
npm run lint
```

## 프로젝트 구조

```text
.
├─ src/
│  ├─ App.jsx
│  ├─ index.css
│  └─ main.jsx
├─ index.html
└─ vite.config.js
```

## 계산 관련 참고

- 실제 금융상품의 우대금리, 과세 기준, 일할 계산 방식은 금융사/상품별로 다를 수 있습니다.
- 본 계산 결과는 참고용이며, 최종 금액은 각 금융기관 안내를 확인해 주세요.
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
