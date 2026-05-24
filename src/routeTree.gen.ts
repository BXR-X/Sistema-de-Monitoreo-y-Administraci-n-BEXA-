/* eslint-disable */

// @ts-nocheck

// noinspection JSUnusedGlobalSymbols

// You should NOT make any changes in this file as it will be overwritten.
// Additionally, you should also exclude this file from your linter and/or formatter to prevent it from being checked or modified.

import { Route as rootRouteImport } from './routes/__root'
import { Route as VmsRouteImport } from './routes/vms'
import { Route as UsersRouteImport } from './routes/users'
import { Route as StatsRouteImport } from './routes/stats'
import { Route as SocRouteImport } from './routes/soc'
import { Route as ServersRouteImport } from './routes/servers'
import { Route as NocRouteImport } from './routes/noc'
import { Route as NetworkRouteImport } from './routes/network'
import { Route as LogsRouteImport } from './routes/logs'
import { Route as IncidentsRouteImport } from './routes/incidents'
import { Route as AlertsRouteImport } from './routes/alerts'
import { Route as IndexRouteImport } from './routes/index'

const VmsRoute = VmsRouteImport.update({
  id: '/vms',
  path: '/vms',
  getParentRoute: () => rootRouteImport,
} as any)
const UsersRoute = UsersRouteImport.update({
  id: '/users',
  path: '/users',
  getParentRoute: () => rootRouteImport,
} as any)
const StatsRoute = StatsRouteImport.update({
  id: '/stats',
  path: '/stats',
  getParentRoute: () => rootRouteImport,
} as any)
const SocRoute = SocRouteImport.update({
  id: '/soc',
  path: '/soc',
  getParentRoute: () => rootRouteImport,
} as any)
const ServersRoute = ServersRouteImport.update({
  id: '/servers',
  path: '/servers',
  getParentRoute: () => rootRouteImport,
} as any)
const NocRoute = NocRouteImport.update({
  id: '/noc',
  path: '/noc',
  getParentRoute: () => rootRouteImport,
} as any)
const NetworkRoute = NetworkRouteImport.update({
  id: '/network',
  path: '/network',
  getParentRoute: () => rootRouteImport,
} as any)
const LogsRoute = LogsRouteImport.update({
  id: '/logs',
  path: '/logs',
  getParentRoute: () => rootRouteImport,
} as any)
const IncidentsRoute = IncidentsRouteImport.update({
  id: '/incidents',
  path: '/incidents',
  getParentRoute: () => rootRouteImport,
} as any)
const AlertsRoute = AlertsRouteImport.update({
  id: '/alerts',
  path: '/alerts',
  getParentRoute: () => rootRouteImport,
} as any)
const IndexRoute = IndexRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => rootRouteImport,
} as any)

export interface FileRoutesByFullPath {
  '/': typeof IndexRoute
  '/alerts': typeof AlertsRoute
  '/incidents': typeof IncidentsRoute
  '/logs': typeof LogsRoute
  '/network': typeof NetworkRoute
  '/noc': typeof NocRoute
  '/servers': typeof ServersRoute
  '/soc': typeof SocRoute
  '/stats': typeof StatsRoute
  '/users': typeof UsersRoute
  '/vms': typeof VmsRoute
}
export interface FileRoutesByTo {
  '/': typeof IndexRoute
  '/alerts': typeof AlertsRoute
  '/incidents': typeof IncidentsRoute
  '/logs': typeof LogsRoute
  '/network': typeof NetworkRoute
  '/noc': typeof NocRoute
  '/servers': typeof ServersRoute
  '/soc': typeof SocRoute
  '/stats': typeof StatsRoute
  '/users': typeof UsersRoute
  '/vms': typeof VmsRoute
}
export interface FileRoutesById {
  __root__: typeof rootRouteImport
  '/': typeof IndexRoute
  '/alerts': typeof AlertsRoute
  '/incidents': typeof IncidentsRoute
  '/logs': typeof LogsRoute
  '/network': typeof NetworkRoute
  '/noc': typeof NocRoute
  '/servers': typeof ServersRoute
  '/soc': typeof SocRoute
  '/stats': typeof StatsRoute
  '/users': typeof UsersRoute
  '/vms': typeof VmsRoute
}
export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath
  fullPaths:
    | '/'
    | '/alerts'
    | '/incidents'
    | '/logs'
    | '/network'
    | '/noc'
    | '/servers'
    | '/soc'
    | '/stats'
    | '/users'
    | '/vms'
  fileRoutesByTo: FileRoutesByTo
  to:
    | '/'
    | '/alerts'
    | '/incidents'
    | '/logs'
    | '/network'
    | '/noc'
    | '/servers'
    | '/soc'
    | '/stats'
    | '/users'
    | '/vms'
  id:
    | '__root__'
    | '/'
    | '/alerts'
    | '/incidents'
    | '/logs'
    | '/network'
    | '/noc'
    | '/servers'
    | '/soc'
    | '/stats'
    | '/users'
    | '/vms'
  fileRoutesById: FileRoutesById
}
export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute
  AlertsRoute: typeof AlertsRoute
  IncidentsRoute: typeof IncidentsRoute
  LogsRoute: typeof LogsRoute
  NetworkRoute: typeof NetworkRoute
  NocRoute: typeof NocRoute
  ServersRoute: typeof ServersRoute
  SocRoute: typeof SocRoute
  StatsRoute: typeof StatsRoute
  UsersRoute: typeof UsersRoute
  VmsRoute: typeof VmsRoute
}

declare module '@tanstack/react-router' {
  interface FileRoutesByPath {
    '/vms': {
      id: '/vms'
      path: '/vms'
      fullPath: '/vms'
      preLoaderRoute: typeof VmsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/users': {
      id: '/users'
      path: '/users'
      fullPath: '/users'
      preLoaderRoute: typeof UsersRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/stats': {
      id: '/stats'
      path: '/stats'
      fullPath: '/stats'
      preLoaderRoute: typeof StatsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/soc': {
      id: '/soc'
      path: '/soc'
      fullPath: '/soc'
      preLoaderRoute: typeof SocRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/servers': {
      id: '/servers'
      path: '/servers'
      fullPath: '/servers'
      preLoaderRoute: typeof ServersRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/noc': {
      id: '/noc'
      path: '/noc'
      fullPath: '/noc'
      preLoaderRoute: typeof NocRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/network': {
      id: '/network'
      path: '/network'
      fullPath: '/network'
      preLoaderRoute: typeof NetworkRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/logs': {
      id: '/logs'
      path: '/logs'
      fullPath: '/logs'
      preLoaderRoute: typeof LogsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/incidents': {
      id: '/incidents'
      path: '/incidents'
      fullPath: '/incidents'
      preLoaderRoute: typeof IncidentsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/alerts': {
      id: '/alerts'
      path: '/alerts'
      fullPath: '/alerts'
      preLoaderRoute: typeof AlertsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/': {
      id: '/'
      path: '/'
      fullPath: '/'
      preLoaderRoute: typeof IndexRouteImport
      parentRoute: typeof rootRouteImport
    }
  }
}

const rootRouteChildren: RootRouteChildren = {
  IndexRoute: IndexRoute,
  AlertsRoute: AlertsRoute,
  IncidentsRoute: IncidentsRoute,
  LogsRoute: LogsRoute,
  NetworkRoute: NetworkRoute,
  NocRoute: NocRoute,
  ServersRoute: ServersRoute,
  SocRoute: SocRoute,
  StatsRoute: StatsRoute,
  UsersRoute: UsersRoute,
  VmsRoute: VmsRoute,
}
export const routeTree = rootRouteImport
  ._addFileChildren(rootRouteChildren)
  ._addFileTypes<FileRouteTypes>()
