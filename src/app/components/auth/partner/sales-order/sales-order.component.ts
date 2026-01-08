import { Component, OnInit, inject, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { CheckboxModule } from 'primeng/checkbox';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TimelineModule } from 'primeng/timeline';
import { TagModule } from 'primeng/tag';
import { AutoCompleteModule, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { MessageService, MenuItem } from 'primeng/api';
import { AuthService } from 'app/services';
import { SalesOrderService } from 'app/services/sales-order.service';
import { 
  BusinessPartner, 
  PaymentMethod, 
  PaymentTerm, 
  Branch, 
  Freight, 
  Utilization,
  Product,
  SalesOrder,
  SalesOrderHistory
} from 'app/models/sales-order.model';

// Interface for editable order item
export interface OrderItem {
  id: number;
  product?: Product;
  code: string;
  name: string;
  quantity: number;
  price: number;
  discount: number;
  weight: number;
  size: number;
  total: number;
}

@Component({
  selector: 'app-sales-order',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    CalendarModule,
    InputNumberModule,
    TextareaModule,
    ToastModule,
    BreadcrumbModule,
    CheckboxModule,
    TableModule,
    TooltipModule,
    TimelineModule,
    TagModule,
    AutoCompleteModule
  ],
  providers: [MessageService],
  templateUrl: './sales-order.component.html',
  styleUrl: './sales-order.component.css'
})
export class SalesOrderComponent implements OnInit, AfterViewChecked {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private salesOrderService = inject(SalesOrderService);
  private messageService = inject(MessageService);

  // ViewChild for timeline scroll
  @ViewChild('timelineContainer') timelineContainer!: ElementRef<HTMLDivElement>;
  private shouldScrollTimeline = false;

  salesOrderForm!: FormGroup;
  loading = false;

  // Mode: 'create', 'view', 'edit'
  mode: 'create' | 'view' | 'edit' = 'create';
  orderId: number | null = null;
  currentOrder: SalesOrder | null = null;

  // Order history/timeline
  orderHistory: SalesOrderHistory[] = [];

  // Reversed order history (most recent first)
  get orderHistoryReversed(): SalesOrderHistory[] {
    return [...this.orderHistory].reverse();
  }

  // Dropdown options (for autocomplete filtering)
  businessPartners: BusinessPartner[] = [];
  filteredBusinessPartners: BusinessPartner[] = [];
  paymentMethods: PaymentMethod[] = [];
  filteredPaymentMethods: PaymentMethod[] = [];
  paymentTerms: PaymentTerm[] = [];
  filteredPaymentTerms: PaymentTerm[] = [];
  branches: Branch[] = [];
  filteredBranches: Branch[] = [];
  freights: Freight[] = [];
  filteredFreights: Freight[] = [];
  utilizations: Utilization[] = [];
  filteredUtilizations: Utilization[] = [];

  // Products for autocomplete
  filteredProducts: Product[] = [];

  // Order items (editable table)
  orderItems: OrderItem[] = [];
  private nextItemId = 1;

  // Cached totals for performance
  private _subtotal = 0;
  private _totalDiscount = 0;
  private _grandTotal = 0;

  // Current user info
  currentUser: any;

  // Breadcrumb
  breadcrumbItems: MenuItem[] = [];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  // Page title based on mode
  get pageTitle(): string {
    switch (this.mode) {
      case 'view': return 'Visualizar Pedido de Venda';
      case 'edit': return 'Editar Pedido de Venda';
      default: return 'Novo Pedido de Venda';
    }
  }

  get pageIcon(): string {
    switch (this.mode) {
      case 'view': return 'pi pi-eye';
      case 'edit': return 'pi pi-pencil';
      default: return 'pi pi-shopping-cart';
    }
  }

  get submitButtonLabel(): string {
    return this.mode === 'edit' ? 'Salvar Alterações' : 'Criar Pedido';
  }

  get isReadOnly(): boolean {
    return this.mode === 'view';
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.initForm();
    this.loadDropdownData();
    
    // Check route params to determine mode
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.orderId = +params['id'];
        // Check if it's edit mode
        this.route.url.subscribe(url => {
          const isEdit = url.some(segment => segment.path === 'edit');
          this.mode = isEdit ? 'edit' : 'view';
          this.updateBreadcrumb();
          this.loadOrder(this.orderId!);
        });
      } else {
        this.mode = 'create';
        this.updateBreadcrumb();
        this.addItem(); // Start with one empty row for new orders
      }
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScrollTimeline && this.timelineContainer) {
      this.scrollTimelineToEnd();
      this.shouldScrollTimeline = false;
    }
  }

  private scrollTimelineToEnd() {
    if (this.timelineContainer?.nativeElement) {
      const container = this.timelineContainer.nativeElement;
      // Scroll to start (most recent is first now)
      container.scrollLeft = 0;
    }
  }

  updateBreadcrumb() {
    this.breadcrumbItems = [
      { label: 'Vendas', icon: 'pi pi-shopping-cart' },
      { label: 'Lista de Pedidos', routerLink: '/sales-list' }
    ];
    
    if (this.orderId) {
      this.breadcrumbItems.push({ 
        label: `Pedido #${this.orderId}`,
        routerLink: this.mode === 'edit' ? ['/sales-order', this.orderId] : undefined
      });
      if (this.mode === 'edit') {
        this.breadcrumbItems.push({ label: 'Editar' });
      }
    } else {
      this.breadcrumbItems.push({ label: 'Novo Pedido' });
    }
  }

  loadOrder(id: number) {
    this.loading = true;
    this.salesOrderService.getSalesOrderById(id).subscribe({
      next: (order) => {
        this.currentOrder = order;
        this.populateForm(order);
        this.loadOrderHistory(id);
        this.loading = false;
      },
      error: (error) => {
        // Mock data for demonstration
        this.currentOrder = this.getMockOrder(id);
        this.populateForm(this.currentOrder);
        this.orderHistory = this.getMockHistory(id);
        this.shouldScrollTimeline = true;
        this.loading = false;
      }
    });
  }

  loadOrderHistory(id: number) {
    this.salesOrderService.getSalesOrderHistory(id).subscribe({
      next: (history) => {
        this.orderHistory = history;
        this.shouldScrollTimeline = true;
      },
      error: () => {
        this.orderHistory = this.getMockHistory(id);
        this.shouldScrollTimeline = true;
      }
    });
  }

  getMockOrder(id: number): SalesOrder {
    return {
      id_sales_order: id,
      redespacho: 0,
      data_lancamento: '2025-12-01',
      data_entrega: '2025-12-08',
      discount: 5,
      observation: 'Pedido urgente - entregar pela manhã',
      id_company: 1,
      id_business_partner: 1,
      id_company_branch: 1,
      business_partner_name: 'ABC Ltda',
      branch_name: 'Matriz',
      payment_method_name: 'PIX',
      payment_term_name: '30 dias',
      freight_name: 'FOB',
      utilization_name: 'Revenda',
      created_by_username: 'admin',
      created_at: '2025-12-01T10:30:00',
      updated_by_username: 'maria.santos',
      updated_at: '2025-12-05T14:20:00',
      items: [
        {
          id_sales_order_product: 1,
          code: 'PROD001',
          name: 'Produto A',
          data_lancamento: '2025-12-01',
          data_entrega: '2025-12-08',
          weight: 1.5,
          size: 10,
          quantity: 5,
          discount: 10,
          price: 150.00,
          id_sales_order: id
        },
        {
          id_sales_order_product: 2,
          code: 'PROD002',
          name: 'Produto B',
          data_lancamento: '2025-12-01',
          data_entrega: '2025-12-08',
          weight: 2.0,
          size: 15,
          quantity: 3,
          discount: 5,
          price: 200.00,
          id_sales_order: id
        }
      ]
    };
  }

  getMockHistory(id: number): SalesOrderHistory[] {
    return [
      {
        id: 1,
        action: 'created',
        user_id: 1,
        username: 'admin',
        timestamp: '2025-12-01T10:30:00',
        description: 'Pedido criado'
      },
      {
        id: 2,
        action: 'updated',
        field_changed: 'data_entrega',
        old_value: '2025-12-05',
        new_value: '2025-12-08',
        user_id: 2,
        username: 'joao.silva',
        timestamp: '2025-12-03T09:15:00',
        description: 'Data de entrega alterada'
      },
      {
        id: 3,
        action: 'updated',
        field_changed: 'observation',
        old_value: '',
        new_value: 'Pedido urgente - entregar pela manhã',
        user_id: 3,
        username: 'maria.santos',
        timestamp: '2025-12-05T14:20:00',
        description: 'Observação adicionada'
      }
    ];
  }

  populateForm(order: SalesOrder) {
    // Find the related objects for autocomplete
    const businessPartner = this.businessPartners.find(bp => bp.id_business_partner === order.id_business_partner) || {
      id_business_partner: order.id_business_partner,
      nome_fantasia: order.business_partner_name || '',
      razao_social: '',
      cnpj: '',
      email: '',
      phone: ''
    };

    const branch = this.branches.find(b => b.id_branch === order.id_company_branch) || {
      id_branch: order.id_company_branch,
      name: order.branch_name || '',
      code: ''
    };

    this.salesOrderForm.patchValue({
      id_business_partner: businessPartner,
      id_company_branch: branch,
      data_lancamento: new Date(order.data_lancamento),
      data_entrega: new Date(order.data_entrega),
      discount: order.discount,
      redespacho: order.redespacho,
      observation: order.observation
    });

    // Populate items
    if (order.items && order.items.length > 0) {
      this.orderItems = order.items.map((item, index) => ({
        id: index + 1,
        product: {
          id_product: 0,
          code: item.code,
          name: item.name,
          price: item.price,
          weight: item.weight || 0,
          size: item.size || 0
        },
        code: item.code,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        discount: item.discount,
        weight: item.weight || 0,
        size: item.size || 0,
        total: (item.quantity * item.price) * (1 - item.discount / 100)
      }));
      this.nextItemId = this.orderItems.length + 1;
      this.recalculateAllTotals();
    } else {
      this.addItem();
    }

    // Disable form if in view mode
    if (this.mode === 'view') {
      this.salesOrderForm.disable();
    }
  }

  getHistoryIcon(action: string): string {
    switch (action) {
      case 'created': return 'pi pi-plus-circle';
      case 'updated': return 'pi pi-pencil';
      case 'viewed': return 'pi pi-eye';
      default: return 'pi pi-info-circle';
    }
  }

  getHistoryColor(action: string): string {
    switch (action) {
      case 'created': return '#22c55e';
      case 'updated': return '#3b82f6';
      case 'viewed': return '#6b7280';
      default: return '#6b7280';
    }
  }

  formatHistoryDate(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleDateString('pt-BR') + ' às ' + date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  switchToEditMode() {
    if (this.orderId) {
      this.router.navigate(['/sales-order', this.orderId, 'edit']);
    }
  }

  initForm() {
    const today = new Date();
    const deliveryDate = new Date();
    deliveryDate.setDate(today.getDate() + 7); // Default: 7 days from now

    this.salesOrderForm = this.fb.group({
      id_business_partner: [null, Validators.required],
      id_company_branch: [null, Validators.required],
      data_lancamento: [{value: today, disabled: true}],
      data_entrega: [deliveryDate, Validators.required],
      id_company_payment_method: [null],
      id_company_payment_term: [null],
      id_company_utilization: [null],
      id_company_freight: [null],
      discount: [0, [Validators.min(0), Validators.max(100)]],
      redespacho: [0],
      observation: ['']
    });
  }

  loadDropdownData() {
    // Load all dropdown data in parallel for initial population
    this.salesOrderService.getBusinessPartners().subscribe(data => {
      this.businessPartners = data;
      this.filteredBusinessPartners = data;
    });
    this.salesOrderService.getPaymentMethods().subscribe(data => {
      this.paymentMethods = data;
      this.filteredPaymentMethods = data;
    });
    this.salesOrderService.getPaymentTerms().subscribe(data => {
      this.paymentTerms = data;
      this.filteredPaymentTerms = data;
    });
    this.salesOrderService.getBranches().subscribe(data => {
      this.branches = data;
      this.filteredBranches = data;
    });
    this.salesOrderService.getFreights().subscribe(data => {
      this.freights = data;
      this.filteredFreights = data;
    });
    this.salesOrderService.getUtilizations().subscribe(data => {
      this.utilizations = data;
      this.filteredUtilizations = data;
    });
  }

  // ==================== AUTOCOMPLETE FILTER METHODS ====================

  filterBusinessPartners(event: AutoCompleteCompleteEvent): void {
    const query = event.query.toLowerCase();
    this.salesOrderService.searchBusinessPartners(query).subscribe(data => {
      this.filteredBusinessPartners = data;
    });
  }

  filterPaymentMethods(event: AutoCompleteCompleteEvent): void {
    const query = event.query.toLowerCase();
    this.salesOrderService.searchPaymentMethods(query).subscribe(data => {
      this.filteredPaymentMethods = data;
    });
  }

  filterPaymentTerms(event: AutoCompleteCompleteEvent): void {
    const query = event.query.toLowerCase();
    this.salesOrderService.searchPaymentTerms(query).subscribe(data => {
      this.filteredPaymentTerms = data;
    });
  }

  filterBranches(event: AutoCompleteCompleteEvent): void {
    const query = event.query.toLowerCase();
    this.salesOrderService.searchBranches(query).subscribe(data => {
      this.filteredBranches = data;
    });
  }

  filterFreights(event: AutoCompleteCompleteEvent): void {
    const query = event.query.toLowerCase();
    this.salesOrderService.searchFreights(query).subscribe(data => {
      this.filteredFreights = data;
    });
  }

  filterUtilizations(event: AutoCompleteCompleteEvent): void {
    const query = event.query.toLowerCase();
    this.salesOrderService.searchUtilizations(query).subscribe(data => {
      this.filteredUtilizations = data;
    });
  }

  filterProducts(event: AutoCompleteCompleteEvent): void {
    const query = event.query;
    this.salesOrderService.searchProducts(query).subscribe(data => {
      this.filteredProducts = data;
    });
  }

  onSubmit() {
    if (this.mode === 'view') {
      return; // Cannot submit in view mode
    }

    if (this.salesOrderForm.invalid) {
      this.salesOrderForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'Preencha todos os campos obrigatórios'
      });
      return;
    }

    // Validate items
    if (!this.hasValidItems()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'Adicione pelo menos um item válido ao pedido'
      });
      return;
    }

    this.loading = true;
    const formValue = this.salesOrderForm.value;

    // Extract IDs from autocomplete objects
    const extractId = (value: any, idField: string): number | null => {
      if (value === null || value === undefined) return null;
      if (typeof value === 'object') return value[idField] || null;
      if (typeof value === 'number') return value;
      if (typeof value === 'string') {
        const parsed = parseInt(value, 10);
        return isNaN(parsed) ? null : parsed;
      }
      return null;
    };

    // Format dates and prepare items
    const orderData = {
      ...formValue,
      // Extract IDs from autocomplete objects
      id_business_partner: extractId(formValue.id_business_partner, 'id_business_partner'),
      id_company_branch: extractId(formValue.id_company_branch, 'id_branch'),
      id_company_payment_method: extractId(formValue.id_company_payment_method, 'id_payment_method'),
      id_company_payment_term: extractId(formValue.id_company_payment_term, 'id_payment_terms'),
      id_company_freight: extractId(formValue.id_company_freight, 'id_freight'),
      id_company_utilization: extractId(formValue.id_company_utilization, 'id_utilization'),
      // data_lancamento is auto-generated by backend, don't send it
      data_entrega: this.formatDate(formValue.data_entrega),
      items: this.orderItems
        .filter(item => item.code && item.quantity > 0)
        .map(item => ({
          code: item.code,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          discount: item.discount,
          weight: item.weight || 0,
          size: item.size || 0,
          data_entrega: this.formatDate(formValue.data_entrega)
        }))
    };

    // Remove data_lancamento from payload - it's auto-generated
    delete orderData.data_lancamento;

    if (this.mode === 'edit' && this.orderId) {
      // Update existing order
      this.salesOrderService.updateSalesOrder(this.orderId, orderData).subscribe({
        next: (response) => {
          this.loading = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Pedido de venda atualizado com sucesso!'
          });
          setTimeout(() => {
            this.router.navigate(['/sales-order', this.orderId]);
          }, 1500);
        },
        error: (error) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: error.error?.detail || 'Erro ao atualizar pedido de venda'
          });
        }
      });
    } else {
      // Create new order
      this.salesOrderService.createSalesOrder(orderData).subscribe({
        next: (response) => {
          this.loading = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Pedido de venda criado com sucesso!'
          });
          setTimeout(() => {
            this.router.navigate(['/sales-list']);
          }, 1500);
        },
        error: (error) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: error.error?.detail || 'Erro ao criar pedido de venda'
          });
        }
      });
    }
  }

  formatDate(date: Date): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  goBack() {
    this.router.navigate(['/sales-list']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.salesOrderForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  // ==================== ORDER ITEMS METHODS ====================

  /**
   * Add a new empty item to the order
   */
  addItem(): void {
    const newItem: OrderItem = {
      id: this.nextItemId++,
      product: undefined,
      code: '',
      name: '',
      quantity: 1,
      price: 0,
      discount: 0,
      weight: 0,
      size: 0,
      total: 0
    };
    this.orderItems = [...this.orderItems, newItem];
  }

  /**
   * Remove an item from the order
   */
  removeItem(item: OrderItem): void {
    if (this.orderItems.length > 1) {
      this.orderItems = this.orderItems.filter(i => i.id !== item.id);
      this.recalculateAllTotals();
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'O pedido deve ter pelo menos um item'
      });
    }
  }

  /**
   * Handle product selection from autocomplete
   */
  onProductSelect(item: OrderItem, product: Product): void {
    item.product = product;
    item.code = product.code;
    item.name = product.name;
    item.price = product.price;
    item.weight = product.weight;
    item.size = product.size;
    this.calculateItemTotal(item);
  }

  /**
   * Clear product selection
   */
  onProductClear(item: OrderItem): void {
    item.product = undefined;
    item.code = '';
    item.name = '';
    item.price = 0;
    item.weight = 0;
    item.size = 0;
    item.total = 0;
    this.recalculateAllTotals();
  }

  /**
   * Calculate the total for a single item
   */
  calculateItemTotal(item: OrderItem): void {
    const subtotal = item.quantity * item.price;
    const discountAmount = subtotal * (item.discount / 100);
    item.total = subtotal - discountAmount;
    this.recalculateAllTotals();
  }

  /**
   * Recalculate all order totals and cache them
   */
  recalculateAllTotals(): void {
    this._subtotal = this.orderItems.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    
    const itemDiscounts = this.orderItems.reduce((sum, item) => {
      const itemSubtotal = item.quantity * item.price;
      return sum + (itemSubtotal * (item.discount / 100));
    }, 0);
    
    // Apply general discount from form
    const generalDiscount = this.salesOrderForm?.get('discount')?.value || 0;
    const afterItemDiscounts = this._subtotal - itemDiscounts;
    const generalDiscountAmount = afterItemDiscounts * (generalDiscount / 100);
    
    this._totalDiscount = itemDiscounts + generalDiscountAmount;
    this._grandTotal = afterItemDiscounts - generalDiscountAmount;
  }

  /**
   * Calculate order totals (subtotal, discount, total)
   */
  calculateOrderTotals(): { subtotal: number; totalDiscount: number; total: number } {
    return {
      subtotal: this._subtotal,
      totalDiscount: this._totalDiscount,
      total: this._grandTotal
    };
  }

  /**
   * Get order subtotal
   */
  getSubtotal(): number {
    return this._subtotal;
  }

  /**
   * Get total discount amount
   */
  getTotalDiscount(): number {
    return this._totalDiscount;
  }

  /**
   * Get order grand total
   */
  getGrandTotal(): number {
    return this._grandTotal;
  }

  /**
   * Check if order has valid items
   */
  hasValidItems(): boolean {
    return this.orderItems.some(item => item.product && item.quantity > 0 && item.price > 0);
  }

  /**
   * Handle cell edit complete
   */
  onCellEditComplete(event: any): void {
    const { data } = event;
    this.calculateItemTotal(data);
  }

  /**
   * Duplicate an existing item
   */
  duplicateItem(item: OrderItem): void {
    const newItem: OrderItem = {
      ...item,
      id: this.nextItemId++
    };
    const index = this.orderItems.findIndex(i => i.id === item.id);
    this.orderItems = [
      ...this.orderItems.slice(0, index + 1),
      newItem,
      ...this.orderItems.slice(index + 1)
    ];
    this.recalculateAllTotals();
  }

  /**
   * Called when general discount changes
   */
  onGeneralDiscountChange(): void {
    this.recalculateAllTotals();
  }
}

