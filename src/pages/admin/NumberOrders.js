import { useCallback, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAdmin } from './AdminContext';
import { ActionDialog, DataTable, Field, Heading, Pager, Resource, Status, formatDate, itemsOf, useResource } from './adminUi';

export function OrderQuoteDialog({ providerId, phoneNumber, setupOrganization, onClose }) {
  const { api } = useAdmin();
  const navigate = useNavigate();
  const attemptedQuote = useRef(null);
  const quote = useResource(useCallback(() => api.quoteNumber(providerId, phoneNumber), [api, providerId, phoneNumber]));
  return <ActionDialog title={`Buy ${phoneNumber}`} confirm="Create order" onClose={onClose}
    description="Review the quote. Creating an order queues it for separate submission."
    disabled={quote.loading || Boolean(quote.error)}
    onSubmit={() => {
      const { quoteId, currency, upfrontCost, monthlyCost, expiresAt } = quote.data;
      if (!quoteId || !currency || typeof upfrontCost !== 'string' || typeof monthlyCost !== 'string') throw new Error('The quote did not include both prices.');
      if (attemptedQuote.current !== quoteId && !(Date.parse(expiresAt) > Date.now())) throw new Error('This quote has expired. Open a new quote to continue.');
      attemptedQuote.current = quoteId;
      return api.createOrder(providerId, { quoteId, phoneNumber, currency, maxUpfrontCost: upfrontCost, maxMonthlyCost: monthlyCost, confirmPurchase: true }, `quote-${quoteId}`);
    }} onSuccess={(result) => {
      const id = result.orderId ?? result.id ?? result.order?.id;
      const path = id ? `/admin/number-orders/${encodeURIComponent(id)}` : '/admin/number-orders';
      navigate(/^[1-9]\d*$/.test(setupOrganization || '') ? `${path}?setupOrganization=${setupOrganization}` : path);
    }}>
    <Resource resource={quote}>{(data) => <dl className="admin-details">
      <div><dt>Upfront limit</dt><dd>{data.upfrontCost} {data.currency}</dd></div>
      <div><dt>Monthly limit</dt><dd>{data.monthlyCost} {data.currency}</dd></div>
      <div><dt>Quote expires</dt><dd>{formatDate(data.expiresAt)}</dd></div>
    </dl>}</Resource>
  </ActionDialog>;
}

export default function NumberOrders() {
  const { api } = useAdmin();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const status = params.get('status') || '';
  const resource = useResource(useCallback(() => api.orders({ page, pageSize: 20, status }), [api, page, status]));
  return <section className="workspace-page admin-page">
    <Heading title="Number Orders" description="Review purchases and provider order status.">
      <Link to="/admin/number-search" className="btn-primary">Find a Number</Link>
    </Heading>
    <section className="workspace-panel admin-panel">
      <form className="workspace-actions" onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get('status').trim();
        setParams(value ? { status: value } : {});
      }}>
        <Field label="Order status" name="status" defaultValue={status} placeholder="e.g. queued" />
        <button type="submit" className="btn-outline">Filter</button>
      </form>
      <Resource resource={resource}>{(data) => <>
        <DataTable label="Number orders" columns={['Order', 'Phone Number', 'Status', 'Next Attempt']} rows={itemsOf(data)}>
          {(item) => {
            const id = item.orderId ?? item.id;
            return <tr key={id}><th scope="row"><Link className="workspace-link" to={`/admin/number-orders/${encodeURIComponent(id)}`}>{id}</Link></th><td>{item.phoneNumber || '—'}</td><td><Status value={item.status} /></td><td>{formatDate(item.nextAttemptAt)}</td></tr>;
          }}
        </DataTable>
        <Pager data={data} page={page} setPage={(next) => setParams({ ...(status && { status }), page: next })} />
      </>}</Resource>
    </section>
  </section>;
}

const pollingStatuses = ['submitted', 'submitting', 'pending', 'processing', 'provider_pending', 'outcome_unknown', 'reconciling'];

export function NumberOrderDetail() {
  const { id } = useParams();
  const { api } = useAdmin();
  const [params, setParams] = useSearchParams();
  const setupOrganization = params.get('setupOrganization');
  const action = params.get('action');
  const resource = useResource(useCallback(() => api.order(id), [api, id]));
  const order = resource.data?.order ?? resource.data;
  const poll = !action && !order?.operatorReviewRequired && pollingStatuses.includes(order?.status);
  useEffect(() => {
    if (!poll) return undefined;
    const delay = Date.parse(order.nextAttemptAt) - Date.now();
    const timer = window.setTimeout(resource.reload, Math.max(5000, Math.min(2147483647, delay || 5000)));
    return () => window.clearTimeout(timer);
  }, [order, poll, resource.reload]);

  const operations = {
    submit: ['Submit Order', api.submitOrder, 'Send this queued purchase to the provider.'],
    cancel: ['Cancel Order', api.cancelOrder, 'Cancel the local order while it is still queued.'],
    reconcile: ['Reconcile Order', api.reconcileOrder, 'Refresh the existing order through a provider status check.'],
  };
  const validAction = action === 'reconcile' ? pollingStatuses.includes(order?.status) : order?.status === 'queued';
  const current = validAction && Object.hasOwn(operations, action) && operations[action];
  function selectAction(next) {
    setParams((query) => {
      if (next) query.set('action', next);
      else query.delete('action');
      return query;
    }, { replace: !next });
  }
  return <section className="workspace-page admin-page">
    {/^[1-9]\d*$/.test(setupOrganization || '') && <Link className="workspace-back" to={`/admin/organizations/${setupOrganization}/setup?step=numbers`}>← Back to Organization Setup</Link>}
    <Link className="workspace-back" to="/admin/number-orders">← Back to Number Orders</Link>
    <Heading title="Number Order" description={id}><button type="button" className="btn-outline" onClick={resource.reload}>Refresh</button></Heading>
    <Resource resource={resource}>{() => <section className="workspace-panel admin-panel">
      <div className="workspace-heading"><h2>{order.phoneNumber || 'Order details'}</h2><Status value={order.status} /></div>
      <dl className="admin-details">
        <div><dt>Upfront cost</dt><dd>{order.upfrontCost ?? '—'} {order.currency}</dd></div>
        <div><dt>Monthly cost</dt><dd>{order.monthlyCost ?? '—'} {order.currency}</dd></div>
        <div><dt>Next attempt</dt><dd>{formatDate(order.nextAttemptAt)}</dd></div>
        {order.errorCode && <div><dt>Error</dt><dd>{order.errorCode}</dd></div>}
        {order.managedPhoneNumberId && <div><dt>Managed number</dt><dd><Link className="workspace-link" to={`/admin/phone-numbers/${encodeURIComponent(order.managedPhoneNumberId)}`}>Open Inventory Record</Link></dd></div>}
      </dl>
      <div className="workspace-actions">
        {order.status === 'queued' && <><button type="button" className="btn-primary" onClick={() => selectAction('submit')}>Submit Order</button><button type="button" className="btn-outline" onClick={() => selectAction('cancel')}>Cancel Order</button></>}
        {pollingStatuses.includes(order.status) && <button type="button" className="btn-outline" onClick={() => selectAction('reconcile')}>Reconcile</button>}
      </div>
      {current && <ActionDialog title={current[0]} description={current[2]} confirm={current[0]} onSubmit={() => current[1](id)} onSuccess={resource.reload} onClose={() => selectAction(null)} />}
    </section>}</Resource>
  </section>;
}
