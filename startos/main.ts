import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { getLocalNtfyEnv } from './localNtfy'
import { sdk } from './sdk'
import {
  getElectrumUrl,
  getFrontendOriginEnv,
  getLocalExplorerEnv,
  serverPort,
  uiPort,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  /**
   * ======================== Setup (optional) ========================
   *
   * In this section, we fetch any resources or run any desired preliminary commands.
   */
  console.info('Starting Canary Wallet!')

  const store = await storeJson.read().const(effects)
  if (!store) {
    throw new Error('No store.json')
  }
  const electrum = store.electrum
  if (!electrum) {
    throw new Error('No Electrum server selected')
  }
  const electrumUrl = await getElectrumUrl(effects, electrum)
  if (!electrumUrl) {
    throw new Error('Electrum server bridge address not yet available')
  }
  const mountpoint = '/app/data'
  const frontendOriginEnv = await getFrontendOriginEnv(effects)
  const localExplorerEnv = await getLocalExplorerEnv(effects)
  const localNtfyEnv = await getLocalNtfyEnv(effects, store.ntfy)
  const backendSub = sdk.SubContainer.of(
    effects,
    { imageId: 'backend' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'main',
      subpath: null,
      mountpoint,
      readonly: false,
    }),
    'backend-sub',
  )

  /**
   * ======================== Daemons ========================
   *
   * In this section, we create one or more daemons that define the service runtime.
   *
   * Each daemon defines its own health check, which can optionally be exposed to the user.
   */
  return sdk.Daemons.of(effects)
    .addOneshot('chown', {
      subcontainer: backendSub,
      exec: {
        command: ['chown', '-R', 'canary:canary', mountpoint],
        user: 'root',
      },
      requires: [],
    })
    .addDaemon('server', {
      subcontainer: backendSub,
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          CANARY_NETWORK: 'mainnet',
          CANARY_ELECTRUM_URL: electrumUrl,
          CANARY_BIND_ADDRESS: `0.0.0.0:${serverPort}`,
          CANARY_DATA_DIR: mountpoint,
          CANARY_MODE: 'self-hosted',
          CANARY_SELF_HOSTED_ADMIN_PASSWORD: store.adminPassword,
          CANARY_SYNC_INTERVAL: '60',
          // The web daemon proxies every API call from localhost, so login
          // rate limiting keys on the client in X-Forwarded-For instead.
          CANARY_TRUSTED_PROXY_IPS: '127.0.0.1,::1',
          JWT_SECRET: store.jwtSecret,
          ...frontendOriginEnv,
          ...localExplorerEnv,
          ...localNtfyEnv,
        },
      },
      ready: {
        display: 'Server',
        gracePeriod: 60000,
        fn: () =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://localhost:${serverPort}/api/block-headers/current`,
            {
              successMessage: i18n('The server is ready'),
              errorMessage: i18n('The server is not ready'),
            },
          ),
      },
      requires: ['chown'],
    })
    .addDaemon('web', {
      subcontainer: sdk.SubContainer.of(
        effects,
        { imageId: 'frontend' },
        null,
        'web-sub',
      ),
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          API_URL: `http://localhost:${serverPort}`,
          // The StartOS HTTPS proxy replaces X-Forwarded-For with the client
          // address; pass it to the server's login rate limiter.
          CANARY_FORWARD_CLIENT_IP: 'true',
        },
      },
      ready: {
        display: i18n('Web interface'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n('The web interface is ready'),
            errorMessage: i18n('The web interface is not ready'),
          }),
      },
      requires: [],
    })
})
