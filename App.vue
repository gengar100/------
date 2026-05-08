<script>
import { initWechatCloud } from '@/services/cloud/wechat-cloud'

export default {
  onLaunch() {
    initWechatCloud()
  }
}
</script>

<style lang="scss">
:root,
page {
  --sahara-primary: #bd6230;
  --sahara-primary-soft: #f7e3cf;
  --sahara-secondary: #6f513d;
  --sahara-tertiary: #717a50;
  --sahara-ink: #201b17;
  --sahara-muted: #52443b;
  --sahara-outline: rgba(133, 115, 106, 0.24);
  --sahara-outline-strong: rgba(133, 115, 106, 0.38);
  --sahara-page-bg: #fbf4ec;
  --sahara-surface: rgba(255, 255, 255, 0.96);
  --sahara-surface-soft: rgba(249, 241, 232, 0.88);
  --sahara-surface-deep: #f3ebe2;
  --sahara-surface-strong: #ede5dc;
  --sahara-topbar-bg: rgba(250, 245, 238, 0.86);
  --sahara-nav-bg: rgba(250, 245, 238, 0.98);
  --sahara-shadow: 0 18rpx 40rpx rgba(58, 48, 42, 0.06);
  --sahara-shadow-strong: 0 18rpx 36rpx rgba(73, 55, 42, 0.14);
}

page {
  min-height: 100%;
  background: var(--sahara-page-bg);
  color: var(--sahara-ink);
  font-size: 28rpx;
}

view,
text,
button,
input,
textarea {
  box-sizing: border-box;
}

button {
  margin: 0;
  padding: 0;
  background: transparent;
  line-height: inherit;
  transition: transform 0.16s ease, opacity 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}

button::after {
  border: none;
}

button:active,
.app-button:active,
.sahara-nav-item:active,
.app-option-card:active,
.sahara-detail-toggle:active {
  transform: scale(0.975);
  opacity: 0.88;
}

.app-page {
  min-height: 100vh;
  padding: 114rpx 24rpx calc(138rpx + env(safe-area-inset-bottom));
  animation: sahara-page-enter 0.28s ease both;
}

.sahara-frame {
  min-height: 100vh;
  background: var(--sahara-page-bg);
}

.sahara-frame.sahara-theme-dark {
  --sahara-primary-soft: rgba(194, 101, 42, 0.16);
  --sahara-secondary: #c8ab95;
  --sahara-ink: #f5eee7;
  --sahara-muted: #c3b4a8;
  --sahara-outline: rgba(125, 108, 96, 0.34);
  --sahara-outline-strong: rgba(125, 108, 96, 0.48);
  --sahara-page-bg: #171311;
  --sahara-surface: rgba(33, 27, 23, 0.96);
  --sahara-surface-soft: rgba(42, 34, 30, 0.92);
  --sahara-surface-deep: rgba(54, 44, 39, 0.96);
  --sahara-surface-strong: rgba(66, 54, 48, 0.98);
  --sahara-topbar-bg: rgba(23, 19, 17, 0.88);
  --sahara-nav-bg: rgba(23, 19, 17, 0.98);
  --sahara-shadow: 0 20rpx 44rpx rgba(0, 0, 0, 0.22);
  --sahara-shadow-strong: 0 18rpx 36rpx rgba(0, 0, 0, 0.34);
}

.sahara-topbar {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: calc(12rpx + env(safe-area-inset-top)) 24rpx 16rpx;
  background: var(--sahara-topbar-bg);
  border-bottom: 2rpx solid var(--sahara-outline);
  box-shadow: 0 4rpx 20rpx rgba(58, 48, 42, 0.04);
}

.sahara-topbar-left,
.sahara-topbar-right {
  display: flex;
  align-items: center;
}

.sahara-topbar-left {
  gap: 12rpx;
}

.sahara-icon-button,
.sahara-icon-placeholder {
  width: 80rpx;
  height: 80rpx;
}

.sahara-icon-button {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.26);
}

.sahara-icon-button-round {
  border-radius: 999rpx;
}

.sahara-icon-glyph {
  color: var(--sahara-primary);
  font-size: 36rpx;
  line-height: 1;
}

.sahara-brand-lockup {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.sahara-brand-name {
  color: var(--sahara-primary);
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 48rpx;
  font-style: italic;
  line-height: 1;
  letter-spacing: -0.8rpx;
}

.sahara-bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 0;
  padding: 12rpx 16rpx calc(14rpx + env(safe-area-inset-bottom));
  border-top-left-radius: 30rpx;
  border-top-right-radius: 30rpx;
  background: var(--sahara-nav-bg);
  border-top: 2rpx solid var(--sahara-outline);
  box-shadow: 0 -8rpx 30rpx rgba(58, 48, 42, 0.08);
}

.sahara-nav-item {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 14rpx 20rpx;
  min-height: 82rpx;
  border-radius: 24rpx;
  color: var(--sahara-muted);
}

.sahara-nav-item-active {
  background: var(--sahara-primary);
  color: #ffffff;
  box-shadow: 0 16rpx 34rpx rgba(194, 101, 42, 0.22);
}

.sahara-nav-icon {
  font-size: 30rpx;
  font-weight: 800;
  line-height: 1;
}

.sahara-nav-label {
  font-size: 20rpx;
  font-weight: 600;
  letter-spacing: 0;
}

.app-shell {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}

.app-poster {
  position: relative;
  overflow: hidden;
  padding: 34rpx 28rpx 28rpx;
  border-radius: 30rpx;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(249, 241, 232, 0.94) 100%);
  border: 2rpx solid rgba(216, 194, 181, 0.38);
  box-shadow: 0 20rpx 50rpx rgba(194, 101, 42, 0.08);
}

.app-poster::before,
.app-poster::after {
  content: '';
  position: absolute;
  border-radius: 999rpx;
  pointer-events: none;
}

.app-poster::before {
  width: 260rpx;
  height: 260rpx;
  right: -104rpx;
  top: -108rpx;
  background: rgba(194, 101, 42, 0.12);
}

.app-poster::after {
  width: 220rpx;
  height: 220rpx;
  left: -78rpx;
  bottom: -96rpx;
  background: rgba(228, 230, 175, 0.38);
}

.app-eyebrow,
.app-title,
.app-description,
.app-poster-meta {
  position: relative;
  z-index: 1;
}

.app-eyebrow {
  display: inline-flex;
  align-items: center;
  min-height: 42rpx;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(21, 32, 51, 0.04);
  color: var(--sahara-secondary);
  font-size: 22rpx;
  letter-spacing: 0.5rpx;
  text-transform: uppercase;
}

.app-title {
  display: block;
  max-width: 11em;
  margin-top: 18rpx;
  color: var(--sahara-ink);
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 50rpx;
  font-weight: 600;
  line-height: 1.16;
  letter-spacing: -0.8rpx;
}

.app-description {
  display: block;
  max-width: 30em;
  margin-top: 14rpx;
  color: var(--sahara-muted);
  line-height: 1.68;
  font-size: 25rpx;
}

.app-poster-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 18rpx;
}

.app-meta-pill {
  display: inline-flex;
  align-items: center;
  min-height: 42rpx;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.78);
  border: 2rpx solid rgba(216, 194, 181, 0.56);
  color: #5e5148;
  font-size: 22rpx;
}

.app-card {
  position: relative;
  overflow: hidden;
  padding: 32rpx 28rpx;
  border-radius: 36rpx;
  background: var(--sahara-surface);
  border: 2rpx solid var(--sahara-outline);
  box-shadow: var(--sahara-shadow);
  transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease, border-color 0.18s ease;
}

.app-card-soft {
  background: var(--sahara-surface-soft);
}

.app-card-title {
  display: block;
  margin-bottom: 8rpx;
  color: var(--sahara-ink);
  font-size: 30rpx;
  font-weight: 650;
  letter-spacing: -0.2rpx;
}

.app-card-text {
  display: block;
  color: var(--sahara-muted);
  line-height: 1.68;
}

.app-field {
  margin-bottom: 24rpx;
}

.app-field:last-child {
  margin-bottom: 0;
}

.app-label {
  display: block;
  margin-bottom: 12rpx;
  color: #3f332d;
  font-size: 24rpx;
  font-weight: 600;
}

.app-required {
  color: #ba1a1a;
}

.app-input,
.app-textarea {
  width: 100%;
  padding: 22rpx 20rpx;
  border: 0;
  border-radius: 32rpx;
  background: var(--sahara-surface-deep);
  color: var(--sahara-ink);
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.app-textarea {
  min-height: 220rpx;
}

.app-option-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.app-option-card {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 20rpx 20rpx;
  border-radius: 24rpx;
  border: 2rpx solid var(--sahara-outline);
  background: rgba(255, 255, 255, 0.9);
  transition: transform 0.16s ease, background-color 0.16s ease, border-color 0.16s ease;
}

.app-option-card-selected {
  border-color: rgba(194, 101, 42, 0.24);
  background: rgba(252, 236, 217, 0.62);
}

.app-option-text {
  flex: 1;
  color: var(--sahara-muted);
  line-height: 1.62;
}

.app-divider {
  height: 2rpx;
  margin: 20rpx 0;
  background: linear-gradient(90deg, transparent 0%, rgba(133, 115, 106, 0.16) 18%, rgba(133, 115, 106, 0.16) 82%, transparent 100%);
}

.app-bullet-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.app-bullet-item {
  color: var(--sahara-muted);
  line-height: 1.65;
}

.app-tip {
  display: block;
  margin-top: 12rpx;
  color: #7c6b62;
  font-size: 23rpx;
  line-height: 1.6;
}

.app-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18rpx;
}

.app-meta-label {
  color: #87766c;
  font-size: 23rpx;
}

.app-meta-value {
  color: var(--sahara-ink);
  font-size: 28rpx;
  font-weight: 650;
}

.app-progress {
  overflow: hidden;
  height: 12rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.1);
}

.app-progress-bar {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #c2652a 0%, #e08a51 100%);
  transition: width 0.22s ease;
}

.app-tag {
  display: inline-flex;
  align-items: center;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.1);
  color: var(--sahara-primary);
  font-size: 22rpx;
}

.app-actions {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.app-button {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 96rpx;
  padding: 0 26rpx;
  border-radius: 32rpx;
  font-size: 28rpx;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
}

.app-button-primary {
  background: linear-gradient(180deg, #c2652a 0%, #ab5624 100%);
  color: #ffffff;
  box-shadow: 0 16rpx 34rpx rgba(194, 101, 42, 0.22);
}

.app-button-secondary {
  background: rgba(255, 255, 255, 0.88);
  color: var(--sahara-ink);
  border: 2rpx solid var(--sahara-outline);
}

.app-button-ghost {
  background: var(--sahara-surface-soft);
  color: var(--sahara-muted);
  border: 2rpx solid rgba(133, 115, 106, 0.14);
}

.app-button-disabled {
  opacity: 0.52;
}

.app-empty-box,
.app-placeholder-box {
  border-radius: 32rpx;
  border: 2rpx dashed var(--sahara-outline);
  background: var(--sahara-surface-soft);
}

.app-empty-box {
  padding: 30rpx 24rpx;
}

.app-placeholder-box {
  min-height: 260rpx;
}

.app-section-grid {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.app-check-dot {
  width: 28rpx;
  height: 28rpx;
  border-radius: 999rpx;
  border: 2rpx solid rgba(133, 115, 106, 0.45);
  background: rgba(255, 255, 255, 0.7);
}

.app-check-dot-active {
  border-color: rgba(194, 101, 42, 0.3);
  background: radial-gradient(circle at center, #c2652a 0 46%, rgba(194, 101, 42, 0.16) 47% 100%);
}

.app-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12rpx;
}

.app-kpi-item {
  padding: 18rpx 16rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.2);
}

.app-kpi-label {
  display: block;
  color: rgba(252, 236, 217, 0.76);
  font-size: 20rpx;
  letter-spacing: 2rpx;
  text-transform: uppercase;
}

.app-kpi-value {
  display: block;
  margin-top: 10rpx;
  color: #ffffff;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 42rpx;
  line-height: 1;
  font-style: italic;
}

.sahara-detail-section {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.sahara-detail-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  min-height: 118rpx;
  padding: 22rpx 26rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.86);
  border: 2rpx solid rgba(216, 194, 181, 0.38);
  box-shadow: 0 12rpx 30rpx rgba(58, 48, 42, 0.06);
}

.sahara-detail-toggle-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  text-align: left;
}

.sahara-detail-label {
  color: #8d7a6d;
  font-size: 18rpx;
  font-weight: 800;
  letter-spacing: 3rpx;
  text-transform: uppercase;
}

.sahara-detail-title {
  color: var(--sahara-ink);
  font-size: 28rpx;
  font-weight: 650;
}

.sahara-detail-trailing {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.1);
  color: #8d7a6d;
  font-size: 30rpx;
  line-height: 1;
}

.sahara-detail-panel {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  animation: sahara-panel-enter 0.22s ease both;
}

@keyframes sahara-page-enter {
  from {
    opacity: 0;
    transform: translateY(18rpx);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes sahara-panel-enter {
  from {
    opacity: 0;
    transform: translateY(-8rpx);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.sahara-theme-dark .sahara-topbar,
.sahara-theme-dark .sahara-bottom-nav {
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.22);
}

.sahara-theme-dark .sahara-icon-button {
  background: rgba(255, 255, 255, 0.08);
}

.sahara-theme-dark .sahara-detail-toggle {
  background: rgba(33, 27, 23, 0.92);
  border-color: rgba(125, 108, 96, 0.34);
  box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.22);
}

.sahara-theme-dark .sahara-detail-trailing {
  background: rgba(255, 255, 255, 0.06);
}

.sahara-theme-dark .sahara-nav-item {
  color: #baa89b;
}

.sahara-theme-dark .app-option-card,
.sahara-theme-dark .app-button-secondary {
  background: rgba(255, 255, 255, 0.04);
  color: var(--sahara-ink);
}

.sahara-theme-dark .app-option-text,
.sahara-theme-dark .app-meta-label,
.sahara-theme-dark .app-tip {
  color: var(--sahara-muted);
}

.sahara-theme-dark .app-button-ghost {
  color: var(--sahara-muted);
}
</style>
