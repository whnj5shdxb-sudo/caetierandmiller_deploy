
import React, { useState } from 'react';
import { Modal, Steps, Upload, Button, message, Table, Tag, Space, Typography, Row, Col, Statistic, Alert, Tooltip, Badge, Tabs, Input } from 'antd';
import { UploadOutlined, FileTextOutlined, FileExcelOutlined, CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined, ExclamationCircleOutlined, EyeOutlined, ImportOutlined, ClockCircleOutlined, CopyOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import api from '../../api';
import { TNAccount, ImportResult, AccountStatus } from '../../types/tn-account';
import { parseCSV, parseJSON, validateBaseFields, validateAccountStatus } from '../../utils/tn-validation';

const { Title, Text } = Typography;
const { Step } = Steps;
const { TextArea } = Input;

interface ImportWizardProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const ImportWizard: React.FC<ImportWizardProps> = ({ open, onClose, onSuccess }) => {
    const { t } = useTranslation();
    const [currentStep, setCurrentStep] = useState(0);
    const [fileList, setFileList] = useState<any[]>([]);
    
    // Data State
    const [result, setResult] = useState<ImportResult>({
        total: 0,
        valid: 0,
        invalid: 0,
        pending: 0,
        duplicated: 0,
        accounts: [],
    });
    
    // UI State
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const [validating, setValidating] = useState(false);
    const [importing, setImporting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [pasteContent, setPasteContent] = useState('');

    // Reset state when opening
    React.useEffect(() => {
        if (open) {
             setCurrentStep(0);
             setResult({
                total: 0,
                valid: 0,
                invalid: 0,
                pending: 0,
                duplicated: 0,
                accounts: [],
             });
             setSelectedRowKeys([]);
             setFileList([]);
             setErrorMsg(null);
             setPasteContent('');
        }
    }, [open]);

    const processTextContent = (text: string, type: 'json' | 'csv' = 'csv') => {
        try {
            let accounts: TNAccount[] = [];
            if (type === 'json') {
                const json = JSON.parse(text);
                accounts = parseJSON(json);
            } else {
                // Default to iOS for now, or add platform selector?
                // TaskStatusDashboard hardcoded 'ios' for CSV.
                // We can try to detect or default to iOS.
                accounts = parseCSV(text, 'ios');
            }

            if (accounts.length === 0) {
                 throw new Error(t('tn.no_accounts_found') || 'No valid accounts found');
            }

            const normalized = accounts.map((acc, idx) => {
                const baseErrors = validateBaseFields(acc);
                const id = acc.id || `${acc.platform}-${acc.username}-${Date.now()}-${idx}`;
                return {
                    ...acc,
                    id,
                    status: 'PENDING' as AccountStatus,
                    isValid: false,
                    validationError: baseErrors.join('; ') || undefined,
                } as TNAccount;
            });

            // Check for duplicates in current batch
            const seen = new Set();
            normalized.forEach(acc => {
                const key = acc.username || acc.phone;
                if (seen.has(key)) {
                    acc.status = 'DUPLICATED';
                    acc.validationError = 'Duplicate in file';
                }
                if (key) seen.add(key);
            });

            setResult({
                total: normalized.length,
                valid: 0,
                invalid: normalized.filter(a => a.validationError && a.status !== 'DUPLICATED').length,
                pending: normalized.length,
                duplicated: normalized.filter(a => a.status === 'DUPLICATED').length,
                accounts: normalized,
            });
            
            message.success(`${t('tn.parsed_success')} ${normalized.length}`);
            setCurrentStep(1); // Move to next step
        } catch (err: any) {
            console.error(err);
            setErrorMsg(err?.message || t('tn.parse_failed'));
        }
    };

    const handleFile = (file: File) => {
        setErrorMsg(null);
        const reader = new FileReader();
        reader.onload = async (e) => {
            const text = e.target?.result as string;
            if (file.name.toLowerCase().endsWith('.json')) {
                processTextContent(text, 'json');
            } else {
                // Treat .csv and .txt as CSV
                processTextContent(text, 'csv');
            }
        };
        reader.readAsText(file);
        return false;
    };

    const handlePasteSubmit = () => {
        if (!pasteContent.trim()) {
            return setErrorMsg(t('tn.paste_empty_error') || 'Please paste content first');
        }
        // Auto-detect JSON
        if (pasteContent.trim().startsWith('[') || pasteContent.trim().startsWith('{')) {
             processTextContent(pasteContent, 'json');
        } else {
             processTextContent(pasteContent, 'csv');
        }
    };

    const handleValidateAll = async () => {
        setValidating(true);
        try {
            const updated = await Promise.all(
                result.accounts.map(async (acc) => {
                    if (acc.status === 'DUPLICATED') return acc; // Skip duplicates

                    const baseErrors = validateBaseFields(acc);
                    const mergedErrors = baseErrors.length ? baseErrors.join('; ') : undefined;
                    
                    if (mergedErrors) {
                         return { ...acc, status: 'INVALID', isValid: false, validationError: mergedErrors, checkedAt: new Date().toISOString() } as TNAccount;
                    }
                    
                    const { status, error } = await validateAccountStatus(acc);
                    return {
                        ...acc,
                        status,
                        isValid: status === 'VALID',
                        validationError: error,
                        checkedAt: new Date().toISOString(),
                    } as TNAccount;
                })
            );
            
            const valid = updated.filter(a => a.isValid).length;
            const invalid = updated.filter(a => a.status === 'INVALID' || a.status === 'NETWORK_ERROR').length;
            const pending = updated.filter(a => a.status === 'PENDING').length;
            const duplicated = updated.filter(a => a.status === 'DUPLICATED').length;
            
            setResult(prev => ({ ...prev, accounts: updated, valid, invalid, pending, duplicated }));
            
            // Auto-select valid ones
            const validIds = updated.filter(a => a.isValid).map(a => a.id!);
            setSelectedRowKeys(validIds);
            
            message.success(`${t('tn.validate_complete')} Valid: ${valid}, Duplicates: ${duplicated}`);
        } catch (e) {
            message.error(t('tn.validate_error'));
        } finally {
            setValidating(false);
        }
    };

    const handleImportSelected = async () => {
        if (selectedRowKeys.length === 0) return message.warning(t('tn.select_accounts_warning'));
        
        setImporting(true);
        try {
            const selectedAccounts = result.accounts.filter(acc => selectedRowKeys.includes(acc.id!));
            
            // Use the same API endpoint as before
            await api.post('/tn-accounts/import', { accounts: selectedAccounts });
            
            message.success(t('tn.import_success'));
            setCurrentStep(2); // Success step
            onSuccess();
        } catch (e) {
            console.error(e);
            message.error(t('tn.import_failed'));
        } finally {
            setImporting(false);
        }
    };

    const columns = [
        {
            title: t('tn.platform'),
            dataIndex: 'platform',
            width: 80,
            render: (p: string) => <Tag color={p === 'ios' ? 'blue' : 'green'}>{p.toUpperCase()}</Tag>
        },
        {
            title: t('tn.username'),
            dataIndex: 'username',
            render: (text: string, record: TNAccount) => (
                <Space>
                    <Text strong>{text}</Text>
                    {record.validationError && (
                        <Tooltip title={record.validationError}>
                            <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                        </Tooltip>
                    )}
                </Space>
            )
        },
        {
            title: t('tn.status'),
            dataIndex: 'status',
            width: 140,
            render: (status: string) => {
                let color = 'default';
                let icon = <ClockCircleOutlined />;
                if (status === 'VALID') { color = 'success'; icon = <CheckCircleOutlined />; }
                if (status === 'INVALID') { color = 'error'; icon = <CloseCircleOutlined />; }
                if (status === 'DUPLICATED') { color = 'warning'; icon = <ExclamationCircleOutlined />; }
                if (status === 'PENDING') { color = 'processing'; icon = <ReloadOutlined spin />; }
                return <Tag icon={icon} color={color}>{status}</Tag>;
            }
        }
    ];

    return (
        <Modal
            title={t('tn.import_wizard_title')}
            open={open}
            onCancel={onClose}
            width={800}
            style={{ maxWidth: '95vw', top: 20 }}
            footer={null}
            maskClosable={false}
        >
            <Steps current={currentStep} style={{ marginBottom: 24 }}>
                <Step title={t('tn.step_upload')} icon={<UploadOutlined />} />
                <Step title={t('tn.step_validate')} icon={<CheckCircleOutlined />} />
                <Step title={t('tn.step_result')} icon={<ImportOutlined />} />
            </Steps>

            {/* Step 1: Upload / Paste */}
            {currentStep === 0 && (
                <>
                    <Tabs defaultActiveKey="1" items={[
                        {
                            key: '1',
                            label: t('tn.tab_file'),
                            children: (
                                <div style={{ padding: '20px 0', textAlign: 'center' }}>
                                    <Upload.Dragger
                                        beforeUpload={handleFile}
                                        showUploadList={false}
                                        accept=".csv,.json,.txt"
                                        style={{ padding: 40 }}
                                    >
                                        <p className="ant-upload-drag-icon">
                                            <UploadOutlined style={{ fontSize: 48, color: '#1677ff' }} />
                                        </p>
                                        <p className="ant-upload-text">{t('tn.drag_upload_text')}</p>
                                        <p className="ant-upload-hint">{t('tn.drag_upload_hint')}</p>
                                    </Upload.Dragger>
                                </div>
                            )
                        },
                        {
                            key: '2',
                            label: t('tn.tab_paste'),
                            children: (
                                <div style={{ padding: '20px 0' }}>
                                    <TextArea 
                                        rows={10} 
                                        value={pasteContent}
                                        onChange={(e) => setPasteContent(e.target.value)}
                                        placeholder={t('tn.paste_placeholder')}
                                        style={{ marginBottom: 16 }}
                                    />
                                    <Button 
                                        type="primary" 
                                        onClick={handlePasteSubmit}
                                        icon={<CopyOutlined />}
                                        block
                                    >
                                        {t('tn.analyze')}
                                    </Button>
                                </div>
                            )
                        }
                    ]} />
                    {errorMsg && <Alert message={errorMsg} type="error" style={{ marginTop: 16 }} showIcon />}
                </>
            )}

            {/* Step 2: Validate & Preview */}
            {currentStep === 1 && (
                <div>
                    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                        <Col span={4}><Statistic title={t('tn.total') || "Total"} value={result.total} prefix={<FileTextOutlined />} /></Col>
                        <Col span={5}><Statistic title={t('tn.valid') || "Valid"} value={result.valid} valueStyle={{ color: '#3f8600' }} prefix={<CheckCircleOutlined />} /></Col>
                        <Col span={5}><Statistic title={t('tn.invalid') || "Invalid"} value={result.invalid} valueStyle={{ color: '#cf1322' }} prefix={<CloseCircleOutlined />} /></Col>
                        <Col span={5}><Statistic title={t('tn.duplicated') || "Duplicated"} value={result.duplicated} valueStyle={{ color: '#faad14' }} prefix={<ExclamationCircleOutlined />} /></Col>
                        <Col span={5}><Statistic title={t('tn.selected') || "Selected"} value={selectedRowKeys.length} prefix={<CheckCircleOutlined />} /></Col>
                    </Row>

                    <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
                        <Space>
                            <Button onClick={() => setCurrentStep(0)}>{t('common.back') || "Back"}</Button>
                            <Button type="primary" onClick={handleValidateAll} loading={validating} icon={<ReloadOutlined />}>
                                {t('tn.validate_all') || "Validate All"}
                            </Button>
                        </Space>
                        <Button 
                            type="primary" 
                            danger 
                            onClick={handleImportSelected} 
                            loading={importing} 
                            disabled={selectedRowKeys.length === 0}
                            icon={<ImportOutlined />}
                        >
                            {t('tn.import_selected') || "Import Selected"} ({selectedRowKeys.length})
                        </Button>
                    </Space>

                    <Table
                        columns={columns}
                        dataSource={result.accounts}
                        rowKey="id"
                        rowSelection={{
                            selectedRowKeys,
                            onChange: setSelectedRowKeys
                        }}
                        pagination={{ pageSize: 5 }}
                        scroll={{ y: 300 }}
                        size="small"
                    />
                </div>
            )}

            {/* Step 3: Result */}
            {currentStep === 2 && (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <CheckCircleOutlined style={{ fontSize: 72, color: '#52c41a', marginBottom: 24 }} />
                    <Title level={3}>{t('tn.import_success_title') || "Import Successful"}</Title>
                    <Text type="secondary">{t('tn.import_success_desc') || "The selected accounts have been added to the system."}</Text>
                    <div style={{ marginTop: 32 }}>
                        <Button type="primary" onClick={() => { onClose(); setCurrentStep(0); }}>{t('common.close') || "Close"}</Button>
                    </div>
                </div>
            )}
        </Modal>
    );
};

export default ImportWizard;
