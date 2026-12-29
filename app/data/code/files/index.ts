import type { SourceFile } from '../types'
import { orderConfirmSnippet, orderSourceFile } from './order'
import { orderLineSourceFile } from './order-line'
import { moneySourceFile } from './money'
import { orderEventsSourceFile } from './order-events'
import { iOrderRepositorySourceFile } from './i-order-repository'
import { placeOrderHandlerSourceFile } from './place-order-handler'
import { placeOrderValidatorSourceFile } from './place-order-validator'
import { orderConfirmedHandlerSourceFile } from './order-confirmed-handler'
import { getOrderHandlerSourceFile } from './get-order-handler'
import { orderConfigurationSourceFile } from './order-configuration'
import { efOrderRepositorySourceFile } from './ef-order-repository'
import { orderingDbContextSourceFile } from './ordering-db-context'
import { outboxDispatcherSourceFile } from './outbox-dispatcher'
import { ordersEndpointsSourceFile, placeOrderEndpointExcerpt } from './orders-endpoints'
import { programSourceFile } from './program'
import { orderTestsSourceFile } from './order-tests'
import { placeOrderHandlerTestsSourceFile } from './place-order-handler-tests'
import { dependencyTestsSourceFile } from './dependency-tests'
import { postgresFixtureSourceFile } from './postgres-fixture'
import { placeOrderEndpointTestsSourceFile } from './place-order-endpoint-tests'

export {
  orderSourceFile,
  orderLineSourceFile,
  moneySourceFile,
  orderEventsSourceFile,
  iOrderRepositorySourceFile,
  placeOrderHandlerSourceFile,
  placeOrderValidatorSourceFile,
  orderConfirmedHandlerSourceFile,
  getOrderHandlerSourceFile,
  orderConfigurationSourceFile,
  efOrderRepositorySourceFile,
  orderingDbContextSourceFile,
  outboxDispatcherSourceFile,
  ordersEndpointsSourceFile,
  programSourceFile,
  orderTestsSourceFile,
  placeOrderHandlerTestsSourceFile,
  dependencyTestsSourceFile,
  postgresFixtureSourceFile,
  placeOrderEndpointTestsSourceFile,
  orderConfirmSnippet,
  placeOrderEndpointExcerpt,
}

export const sourceFiles: SourceFile[] = [
  orderSourceFile,
  orderLineSourceFile,
  moneySourceFile,
  orderEventsSourceFile,
  iOrderRepositorySourceFile,
  placeOrderHandlerSourceFile,
  placeOrderValidatorSourceFile,
  orderConfirmedHandlerSourceFile,
  getOrderHandlerSourceFile,
  orderConfigurationSourceFile,
  efOrderRepositorySourceFile,
  orderingDbContextSourceFile,
  outboxDispatcherSourceFile,
  ordersEndpointsSourceFile,
  programSourceFile,
  orderTestsSourceFile,
  placeOrderHandlerTestsSourceFile,
  dependencyTestsSourceFile,
  postgresFixtureSourceFile,
  placeOrderEndpointTestsSourceFile,
]
