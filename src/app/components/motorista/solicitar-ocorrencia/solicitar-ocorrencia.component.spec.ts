import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SolicitarOcorrenciaComponent } from './solicitar-ocorrencia.component';

describe('SolicitarOcorrenciaComponent', () => {
  let component: SolicitarOcorrenciaComponent;
  let fixture: ComponentFixture<SolicitarOcorrenciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SolicitarOcorrenciaComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SolicitarOcorrenciaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
