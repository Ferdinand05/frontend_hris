import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/shared/PageHeader'
import { CompanyProfileForm } from '@/features/companies/components/CompanyProfileForm'
import { BranchesTab } from '@/features/companies/components/BranchesTab'
import { BranchFormModal } from '@/features/companies/components/BranchFormModal'
import type { Branch } from '@/features/companies/companies.types'

export function CompaniesView() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') === 'branches' ? 'branches' : 'profile'
  const [branchForm, setBranchForm] = useState<{ branch: Branch | null } | null>(null)

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Perusahaan & Cabang' },
        ]}
        title="Perusahaan & Cabang"
        action={
          tab === 'branches' ? (
            <Button type="button" onClick={() => setBranchForm({ branch: null })}>
              + Tambah Cabang
            </Button>
          ) : undefined
        }
      />

      <Tabs
        value={tab}
        onValueChange={(value) => {
          setSearchParams(value === 'branches' ? { tab: 'branches' } : {})
        }}
      >
        <TabsList variant="line">
          <TabsTrigger value="profile">Profil Perusahaan</TabsTrigger>
          <TabsTrigger value="branches">Cabang</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-5">
          <CompanyProfileForm />
        </TabsContent>
        <TabsContent value="branches" className="mt-5">
          <BranchesTab onEdit={(branch) => setBranchForm({ branch })} />
        </TabsContent>
      </Tabs>

      {branchForm && (
        <BranchFormModal
          key={branchForm.branch?.id ?? 'new'}
          branch={branchForm.branch}
          onClose={() => setBranchForm(null)}
        />
      )}
    </>
  )
}
